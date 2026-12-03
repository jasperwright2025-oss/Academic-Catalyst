import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAiLimitError, alertAiLimit, AI_PAUSED_MESSAGE } from "@/lib/generation/aiLimit";
import { WebSearchUnavailableError } from "@/lib/generation/claude";
import { answer, askUsage, AskOutputError, DOC_CHARS } from "@/lib/research/ask";
import { planningWork } from "@/lib/tools/projectText";
import { styleKey } from "@/lib/tools/references";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const clip = (v, n) => String(v ?? "").trim().slice(0, n);

async function signedIn() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

const publicDocs = (docs) => (docs || []).map((d) => ({ name: d.name, words: d.words }));

/** GET /api/ask -> { chats, usage }  the user's saved conversations, newest first. */
export async function GET() {
  const { supabase, user } = await signedIn();
  if (!user) return NextResponse.json({ error: "UNAUTHORIZED", message: "Unauthorized. Login required." }, { status: 401 });
  const { data: chats } = await supabase
    .from("research_chats")
    .select("id, title, updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(50);
  const usage = await askUsage(createAdminClient(), user.id);
  return NextResponse.json({ chats: chats || [], usage });
}

/**
 * POST /api/ask  { chat_id?, message, documents?: [{ name, text }], citation_style?, project_id?, level? }
 * Answers one message, saving both sides to the conversation (a new one when chat_id is absent).
 */
export async function POST(request) {
  const startedAt = Date.now();
  const { supabase, user } = await signedIn();
  if (!user) return NextResponse.json({ error: "UNAUTHORIZED", message: "Please log in to ask a question." }, { status: 401 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "BAD_REQUEST", message: "Invalid request." }, { status: 400 });
  }
  const message = clip(body.message, 4000);
  if (message.length < 2) return NextResponse.json({ error: "BAD_REQUEST", message: "Please type your question." }, { status: 400 });

  const admin = createAdminClient();
  const usage = await askUsage(admin, user.id);
  if (usage.remaining <= 0) {
    return NextResponse.json(
      {
        error: "LIMIT_REACHED",
        message: usage.paid
          ? "You have reached this month's fair-use limit for questions. It resets on the 1st. Contact support if you need more."
          : "You have used this month's free questions. They reset on the 1st, or choose a plan for more.",
        usage,
      },
      { status: 402 }
    );
  }

  // The conversation: an existing one of the user's, or a new one.
  let chat = null;
  if (UUID.test(String(body.chat_id || ""))) {
    const { data } = await supabase
      .from("research_chats")
      .select("id, title, project_id, citation_style, documents")
      .eq("id", body.chat_id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!data) return NextResponse.json({ error: "NOT_FOUND", message: "That conversation could not be found." }, { status: 404 });
    chat = data;
  }

  let projectId = chat?.project_id ?? null;
  if (UUID.test(String(body.project_id || ""))) {
    const { data: owned } = await supabase.from("projects").select("id").eq("id", body.project_id).eq("user_id", user.id).maybeSingle();
    if (owned) projectId = owned.id;
  }
  const style = styleKey(body.citation_style || chat?.citation_style);

  // New uploads join the conversation's documents, within the plan's text allowance.
  const allowance = usage.paid ? DOC_CHARS.paid : DOC_CHARS.free;
  const documents = [...(chat?.documents || [])];
  let docNote = "";
  for (const d of Array.isArray(body.documents) ? body.documents.slice(0, 5) : []) {
    const name = clip(d?.name, 200) || "Document";
    let text = String(d?.text ?? "").replace(/\u0000/g, "").trim();
    if (text.length < 20) continue;
    const used = documents.reduce((n, x) => n + x.text.length, 0);
    const room = allowance - used;
    if (room < 500) {
      docNote = `${name} was not added: this conversation already holds as much document text as your plan allows. Remove a document or start a new conversation.`;
      continue;
    }
    if (text.length > room) {
      text = text.slice(0, room);
      docNote = `Only the first part of ${name} was used, because of your plan's document allowance.`;
    }
    documents.push({ name, words: text.split(/\s+/).filter(Boolean).length, text });
  }

  let history = [];
  if (chat) {
    const { data: earlier } = await supabase
      .from("research_messages")
      .select("role, content")
      .eq("chat_id", chat.id)
      .order("created_at", { ascending: false })
      .limit(10);
    history = (earlier || []).reverse();
  }

  let projectText = "";
  let level = clip(body.level, 60);
  if (projectId) {
    const work = await planningWork(supabase, user.id, projectId).catch(() => null);
    if (work) {
      projectText = work.text;
      level = level || work.project?.level || "";
    }
  }

  let result;
  try {
    result = await answer({ question: message, history, documents, projectText, level, deadlineMs: startedAt + 270 * 1000 });
  } catch (err) {
    if (err instanceof WebSearchUnavailableError) {
      return NextResponse.json({ error: "SEARCH_UNAVAILABLE", message: "The web search is unavailable right now. Nothing was counted. Please try again shortly." }, { status: 503 });
    }
    if (isAiLimitError(err)) {
      await alertAiLimit(admin, err);
      return NextResponse.json({ error: "AI_PAUSED", message: AI_PAUSED_MESSAGE.replace("You have not been charged", "Nothing was counted") }, { status: 503 });
    }
    console.error("Ask error:", err?.status, err?.message);
    return NextResponse.json(
      { error: err instanceof AskOutputError ? "NO_RESULT" : "SERVER_FAULT", message: "The answer could not be finished this time. Nothing was counted. Please try again." },
      { status: 502 }
    );
  }

  const now = new Date().toISOString();
  if (!chat) {
    const { data: created, error } = await admin
      .from("research_chats")
      .insert({ user_id: user.id, project_id: projectId, title: message.replace(/\s+/g, " ").slice(0, 90), citation_style: style, documents })
      .select("id, title, project_id, citation_style, documents")
      .single();
    if (error) {
      console.error("Chat create error:", error);
      return NextResponse.json({ error: "DATABASE_ERROR", message: "Your answer could not be saved. Please try again." }, { status: 500 });
    }
    chat = created;
  } else {
    await admin.from("research_chats").update({ updated_at: now, project_id: projectId, citation_style: style, documents }).eq("id", chat.id);
    chat = { ...chat, project_id: projectId, citation_style: style, documents };
  }

  const { data: saved, error: saveErr } = await admin
    .from("research_messages")
    .insert([
      // Explicit times keep the question before its answer when both are saved together.
      { chat_id: chat.id, user_id: user.id, role: "user", content: message, meta: {}, created_at: now },
      { chat_id: chat.id, user_id: user.id, role: "assistant", content: result.reply, meta: { kind: result.kind, sources: result.sources, doc_note: docNote, offer: result.offer }, created_at: new Date(Date.parse(now) + 1).toISOString() },
    ])
    .select("id, role, content, meta, created_at");
  if (saveErr) console.error("Message save error:", saveErr);

  return NextResponse.json({
    chat: { id: chat.id, title: chat.title, project_id: chat.project_id, citation_style: chat.citation_style, documents: publicDocs(chat.documents) },
    messages: saved || [
      { role: "user", content: message, meta: {}, created_at: now },
      { role: "assistant", content: result.reply, meta: { kind: result.kind, sources: result.sources, doc_note: docNote, offer: result.offer }, created_at: now },
    ],
    usage: await askUsage(admin, user.id),
  });
}
