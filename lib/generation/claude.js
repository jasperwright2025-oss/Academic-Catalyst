// Calls Claude for one stage of a generation job.
// Streams the reply so that, if the stage runs out of time, the text written so far is kept
// and the next stage can carry on from it instead of starting again.
import { Anthropic } from "@anthropic-ai/sdk";

export const MODEL = "claude-sonnet-5-5";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export class WebSearchUnavailableError extends Error {
  constructor(message) {
    super(message || "WEB_SEARCH_UNAVAILABLE");
    this.code = "WEB_SEARCH_UNAVAILABLE";
  }
}

/**
 * Runs one Claude request and returns everything it wrote.
 * deadlineMs: a clock time (Date.now() based). The stream is stopped shortly before it,
 * and { timedOut: true } is returned with the text written up to that point.
 */
// How hard the model reasons before writing. "high" is the model's default and spends a large part of
// each stage on private reasoning. Change with GENERATION_EFFORT (low, medium or high).
const VALID_EFFORT = ["low", "medium", "high"];
let effortSupported = true;

// model: another model than the writer (the audit uses it). fetchLimit: how many pages it may open.
// inputBudget: the most input tokens (fresh, cached and cache-written) all turns together may be billed for;
// once passed, no further turn is sent. Used by the audit so one request cannot run up a large bill.
export async function runClaude({ systemPrompt, userPrompt, history, maxTokens, searchLimit, fetchLimit = 0, deadlineMs, effort, model = MODEL, inputBudget = Infinity }) {
  const chosen = VALID_EFFORT.includes(effort) ? effort : null;
  // history: earlier turns of a conversation, [{ role: "user" | "assistant", content: "text" }].
  const messages = [...(Array.isArray(history) ? history : []), { role: "user", content: userPrompt }];
  const toolList = [
    ...(searchLimit > 0 ? [{ type: "web_search_20250305", name: "web_search", max_uses: searchLimit }] : []),
    ...(fetchLimit > 0 ? [{ type: "web_fetch_20250910", name: "web_fetch", max_uses: fetchLimit, max_content_tokens: 8000 }] : []),
  ];
  const tools = toolList.length ? toolList : undefined;
  const totals = { input: 0, output: 0, cache_read: 0, cache_write: 0, searches: 0 }; // across every turn

  const texts = [];
  const turns = [];
  const searchResults = []; // { url, title, page_age } of every web search result the model saw
  let last = null;
  let timedOut = false;

  for (let turn = 0; turn < 8; turn++) {
    const stream = anthropic.messages.stream({
      model,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages,
      ...(tools ? { tools } : {}),
      ...(chosen && effortSupported ? { output_config: { effort: chosen } } : {}),
    });

    let turnText = "";
    stream.on("text", (delta) => {
      turnText += delta;
    });

    // This version of the SDK drops the parts of tool and thinking blocks it does not know. They are kept
    // here, because a paused turn must be sent back complete.
    const extras = {};
    stream.on("streamEvent", (event) => {
      if (event.type !== "content_block_delta") return;
      const e = (extras[event.index] ||= { json: "", thinking: "", signature: "" });
      if (event.delta.type === "input_json_delta") e.json += event.delta.partial_json || "";
      if (event.delta.type === "thinking_delta") e.thinking += event.delta.thinking || "";
      if (event.delta.type === "signature_delta") e.signature += event.delta.signature || "";
    });

    const msLeft = deadlineMs - Date.now();
    const timer = setTimeout(() => {
      timedOut = true;
      stream.abort();
    }, Math.max(1000, msLeft));

    let response = null;
    try {
      response = await stream.finalMessage();
    } catch (err) {
      if (!timedOut) {
        // If the API ever rejects the effort setting, stop sending it and try this turn again.
        if (chosen && effortSupported && err?.status === 400 && /effort|output_config/i.test(String(err?.message || ""))) {
          console.warn("Effort setting rejected, continuing without it:", err.message);
          effortSupported = false;
          turn -= 1;
          continue;
        }
        const mentionsSearch = /web.?search|tool/i.test(String(err?.message || ""));
        if (tools && mentionsSearch && [400, 403].includes(err?.status)) {
          throw new WebSearchUnavailableError(err.message);
        }
        err.totals = totals; // so the caller can still record what the earlier turns cost
        throw err;
      }
    } finally {
      clearTimeout(timer);
    }

    if (timedOut || !response) {
      texts.push(turnText);
      turns.push({ stop_reason: "timed_out", chars: turnText.length });
      break;
    }

    last = response;
    (response.content || []).forEach((block, i) => {
      const e = extras[i];
      if (!e) return;
      if (block.type === "server_tool_use" && e.json) {
        try {
          block.input = JSON.parse(e.json);
        } catch {
          // keep what the SDK gave
        }
      }
      if (block.type === "thinking") {
        if (e.thinking) block.thinking = e.thinking;
        if (e.signature) block.signature = e.signature;
      }
    });
    totals.input += response.usage?.input_tokens || 0;
    totals.output += response.usage?.output_tokens || 0;
    totals.cache_read += response.usage?.cache_read_input_tokens || 0;
    totals.cache_write += response.usage?.cache_creation_input_tokens || 0;
    totals.searches += response.usage?.server_tool_use?.web_search_requests || 0;
    turns.push({
      stop_reason: response.stop_reason,
      blocks: (response.content || []).map((block) => block.type),
      output_tokens: response.usage?.output_tokens,
    });
    for (const block of response.content || []) {
      if (block.type === "text") texts.push(block.text);
      if (block.type === "web_search_tool_result" && Array.isArray(block.content)) {
        for (const r of block.content) if (r?.url) searchResults.push({ url: r.url, title: r.title || "", page_age: r.page_age || "" });
      }
    }

    // Long research turns can pause; send the work so far back to carry on.
    if (response.stop_reason !== "pause_turn") break;
    // The prompt of the next turn is at least this one's, cached parts included.
    const prompt = (response.usage?.input_tokens || 0) + (response.usage?.cache_read_input_tokens || 0) + (response.usage?.cache_creation_input_tokens || 0);
    if (prompt > 150000) break;
    if (totals.input + totals.cache_read + totals.cache_write > inputBudget) break;
    if (deadlineMs - Date.now() < 20000) {
      timedOut = true;
      break;
    }
    messages.push({
      role: "assistant",
      content: (response.content || []).filter((block) => block.type !== "text" || String(block.text || "").trim()),
    });
  }

  return {
    text: texts.join("\n"),
    timedOut,
    stopReason: timedOut ? "timed_out" : last?.stop_reason,
    usage: last?.usage,
    totals,
    turns,
    searchResults,
  };
}

// Returns the text inside the first matching tag. If the closing tag is missing (the reply was
// cut off), returns everything after the opening tag. Returns null when no tag is present.
export function extractTag(text, tag) {
  const value = String(text || "");
  const open = value.indexOf(`<${tag}>`);
  if (open === -1) return null;
  const start = open + tag.length + 2;
  const close = value.indexOf(`</${tag}>`, start);
  return (close === -1 ? value.slice(start) : value.slice(start, close)).trim();
}
