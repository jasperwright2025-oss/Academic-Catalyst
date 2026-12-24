"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { listChats, getChat, askQuestion, updateChat, deleteChat, listProjects, isUnauthorized, isLimitReached } from "@/lib/api/client";
import { ACCEPTED, fileToText } from "@/lib/client/fileText";
import { CITATION_STYLES, formatReference, formatWebReference, formatInText } from "@/lib/tools/references";
import Markdown from "@/components/app/Markdown";
import ReportLink from "@/components/app/ReportLink";

const LEVELS = ["", "Undergraduate", "Master's", "PhD", "Postgraduate diploma", "Professional or workplace"];
const EXAMPLES = [
  "What theories explain why small businesses adopt mobile money?",
  "Compare purposive and snowball sampling for a qualitative study of health workers",
  "What does recent evidence say about school feeding and attendance in East Africa?",
  "I am reviewing the attached proposal. What should I raise with the author?",
  "Give me critical feedback on my attached report, as a demanding reviewer would",
];
const FEEDBACK_PROMPT = "Give me honest, critical feedback on my attached document, as a demanding supervisor would. What should I fix first?";
// The server reads at most this many characters of a question (app/api/ask/route.js).
const QUESTION_CHARS = 4000;
const COUNT_FROM = 3500;
const WAIT = ["Reading your question", "Searching for evidence", "Checking the sources", "Writing the answer"];

const LABELS = {
  verified: { text: "Checked: scholarly record", cls: "bg-mint text-brand-dark", tip: "Found in the OpenAlex scholarly database. The reference details come from that record." },
  found: { text: "Found in web search", cls: "bg-[#EEF0EA] text-ink-soft", tip: "This page appeared in the web search for this answer. The details are taken from the page, so check them." },
  document: { text: "Your document", cls: "bg-sand text-[#7A4A0C]", tip: "One of the documents you uploaded." },
  unconfirmed: { text: "Not confirmed: check before use", cls: "bg-red-50 text-red-700", tip: "This source could not be confirmed. Do not cite it until you have found and checked it yourself." },
};

const field =
  "w-full rounded-xl border border-[#C9CCC4] bg-white px-3.5 py-3 text-[15px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-[#BFE0D6] disabled:opacity-60";

// *Italic* markers in references, shown as italics; everything else as plain text.
function RefText({ text }) {
  return String(text)
    .split(/(\*[^*]+\*)/g)
    .map((part, i) => (part.startsWith("*") && part.endsWith("*") && part.length > 2 ? <em key={i}>{part.slice(1, -1)}</em> : part));
}

function referenceFor(s, style) {
  if (s.kind === "paper") return formatReference(s.data, style);
  if (s.kind === "document") return s.data.title;
  return formatWebReference(s.data, style);
}

function Sources({ message, style }) {
  const sources = message.meta?.sources || [];
  const [copied, setCopied] = useState(false);
  if (!sources.length) return null;
  const prefix = `src-${message.id || "new"}`;
  const listed = sources.filter((s) => s.kind !== "document");
  async function copy() {
    try {
      const refs = listed.map((s) => referenceFor(s, style).replace(/\*/g, ""));
      await navigator.clipboard.writeText((style === "ieee" ? refs.map((r, i) => `[${listed[i].n}] ${r}`) : [...refs].sort((a, b) => a.localeCompare(b))).join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // the list stays on screen
    }
  }
  return (
    <div className="mt-5 rounded-xl border border-line bg-paper p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold">Sources</p>
        {listed.length > 0 && (
          <button type="button" onClick={copy} className="rounded-full border border-[#C9CCC4] bg-white px-3 py-1 text-xs font-semibold hover:border-ink">
            {copied ? "Copied" : "Copy reference list"}
          </button>
        )}
      </div>
      <ol className="mt-3 space-y-3">
        {sources.map((s) => {
          const label = LABELS[s.status] || LABELS.unconfirmed;
          const url = s.kind === "paper" ? (s.data.doi ? `https://doi.org/${s.data.doi}` : s.data.landing_url) : s.data.url;
          return (
            <li key={s.n} id={`${prefix}-${s.n}`} className="scroll-mt-24 text-sm leading-relaxed">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-brand">[{s.n}]</span>
                <span title={label.tip} className={`rounded-full px-2 py-0.5 text-xs font-semibold ${label.cls}`}>{label.text}</span>
                {s.kind === "paper" && style !== "ieee" && <span className="text-xs text-muted">Cite as {formatInText(s.data, style, s.n)}</span>}
              </div>
              <p className="mt-1 text-ink-soft">
                <RefText text={referenceFor(s, style)} />
                {url && (
                  <>
                    {" "}
                    <a href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline">Open</a>
                  </>
                )}
              </p>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-xs text-muted">
        Sentences without a number come from the assistant&apos;s general knowledge and were not checked against a source in this answer.
      </p>
    </div>
  );
}

function Workspace() {
  const router = useRouter();
  const search = useSearchParams();
  const [chats, setChats] = useState([]);
  const [usage, setUsage] = useState(null);
  const [projects, setProjects] = useState([]);
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [pendingDocs, setPendingDocs] = useState([]);
  const [style, setStyle] = useState("apa");
  const [projectId, setProjectId] = useState(search.get("project") || "");
  const [level, setLevel] = useState("");
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [limitHit, setLimitHit] = useState("");
  const [showList, setShowList] = useState(false);
  const fileInput = useRef(null);
  const bottom = useRef(null);

  useEffect(() => {
    listChats()
      .then((d) => {
        setChats(d.chats || []);
        setUsage(d.usage);
      })
      .catch((err) => (isUnauthorized(err) ? router.push("/login") : setError(err.message)));
    listProjects().then((d) => setProjects(d.projects || [])).catch(() => {});
    const open = search.get("chat");
    if (open) openChat(open);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!busy) return;
    setSeconds(0);
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [busy]);

  const scrollDown = () => setTimeout(() => bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" }), 60);

  async function openChat(id) {
    setError("");
    setShowList(false);
    try {
      const d = await getChat(id);
      setChat(d.chat);
      setMessages(d.messages || []);
      setStyle(d.chat.citation_style || "apa");
      setProjectId(d.chat.project_id || "");
      setPendingDocs([]);
      scrollDown();
    } catch (err) {
      if (isUnauthorized(err)) router.push("/login");
      else setError(err.message);
    }
  }

  function newChat() {
    setChat(null);
    setMessages([]);
    setPendingDocs([]);
    setText("");
    setError("");
    setShowList(false);
  }

  async function addFiles(event) {
    const files = [...(event.target.files || [])];
    event.target.value = "";
    if (!files.length) return;
    setReading(true);
    setError("");
    const added = [];
    for (const file of files.slice(0, 3)) {
      try {
        const t = await fileToText(file);
        added.push({ name: file.name, text: t, words: t.split(/\s+/).filter(Boolean).length });
      } catch (err) {
        setError(`${file.name}: ${err.message}`);
      }
    }
    setPendingDocs((d) => [...d, ...added].slice(0, 5));
    setReading(false);
  }

  async function send(message) {
    const question = String(message ?? text).trim();
    if (busy || question.length < 2) return;
    setBusy(true);
    setError("");
    setLimitHit("");
    const optimistic = { id: `pending-${Date.now()}`, role: "user", content: question, meta: {} };
    setMessages((m) => [...m, optimistic]);
    setText("");
    scrollDown();
    try {
      const d = await askQuestion({
        chat_id: chat?.id,
        message: question,
        documents: pendingDocs.map(({ name, text: t }) => ({ name, text: t })),
        citation_style: style,
        project_id: projectId || undefined,
        level: level || undefined,
      });
      setChat(d.chat);
      setMessages((m) => [...m.filter((x) => x.id !== optimistic.id), ...d.messages]);
      setPendingDocs([]);
      setUsage(d.usage);
      setChats((list) => [{ id: d.chat.id, title: d.chat.title, updated_at: new Date().toISOString() }, ...list.filter((c) => c.id !== d.chat.id)]);
      scrollDown();
    } catch (err) {
      setMessages((m) => m.filter((x) => x.id !== optimistic.id));
      setText(question);
      if (isUnauthorized(err)) router.push("/login");
      else if (isLimitReached(err)) setLimitHit(err.message);
      else setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function changeStyle(value) {
    setStyle(value);
    if (chat?.id) updateChat(chat.id, { citation_style: value }).catch(() => {});
  }

  async function removeSavedDoc(index) {
    if (!chat?.id) return;
    try {
      const d = await updateChat(chat.id, { remove_document: index });
      setChat(d.chat);
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeChat(id) {
    if (!window.confirm("Delete this conversation and any documents in it? This cannot be undone.")) return;
    try {
      await deleteChat(id);
      setChats((list) => list.filter((c) => c.id !== id));
      if (chat?.id === id) newChat();
    } catch (err) {
      setError(err.message);
    }
  }

  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
  const usageText = usage ? `${usage.remaining} of ${usage.limit} questions left this month` : "";

  const history = (
    <div className="rounded-2xl border border-line bg-white p-4">
      <button type="button" onClick={newChat} className="w-full rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">+ New question</button>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted">Saved conversations</p>
      {chats.length === 0 ? (
        <p className="mt-2 text-sm text-muted">Your conversations are saved here.</p>
      ) : (
        <ul className="mt-2 max-h-[60vh] space-y-1 overflow-y-auto">
          {chats.map((c) => (
            <li key={c.id} className={`group flex items-center gap-1 rounded-lg ${chat?.id === c.id ? "bg-mint" : "hover:bg-paper"}`}>
              <button type="button" onClick={() => openChat(c.id)} className="min-w-0 flex-1 px-2 py-1.5 text-left text-sm">
                <span className="line-clamp-2">{c.title}</span>
                <span className="text-xs text-muted">{new Date(c.updated_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
              </button>
              <button type="button" onClick={() => removeChat(c.id)} aria-label={`Delete ${c.title}`} className="px-2 text-muted opacity-60 hover:text-red-700 group-hover:opacity-100">×</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-medium tracking-tight">Ask a question</h1>
          <p className="mt-2 max-w-2xl text-ink-soft">
            Any question, in any field. The assistant asks only what it needs, searches for evidence, checks its sources and keeps the conversation going.
          </p>
        </div>
        {usageText && <span className="rounded-full bg-mint px-3.5 py-2 text-sm font-semibold text-brand-dark">{usageText}</span>}
      </div>

      <div className="mt-8 flex flex-wrap gap-6">
        <aside className="hidden w-64 shrink-0 lg:block">{history}</aside>

        <section className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-center gap-3 lg:hidden">
            <button type="button" onClick={newChat} className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white">+ New question</button>
            <button type="button" onClick={() => setShowList((v) => !v)} className="rounded-full border border-[#C9CCC4] px-4 py-2 text-sm font-semibold">
              {showList ? "Hide saved conversations" : `Saved conversations (${chats.length})`}
            </button>
          </div>
          {showList && <div className="mb-5 lg:hidden">{history}</div>}

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-line bg-white px-5 py-4 text-sm">
            <label className="flex items-center gap-2">
              <span className="font-semibold">Citation style</span>
              <select value={style} onChange={(e) => changeStyle(e.target.value)} className="rounded-lg border border-[#C9CCC4] bg-white px-2 py-1.5">
                {CITATION_STYLES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-2">
              <span className="font-semibold">Project</span>
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} disabled={busy} className="max-w-[14rem] rounded-lg border border-[#C9CCC4] bg-white px-2 py-1.5">
                <option value="">None</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.title.length > 40 ? `${p.title.slice(0, 40)}...` : p.title}</option>)}
              </select>
            </label>
            {!chat && (
              <label className="flex items-center gap-2">
                <span className="font-semibold">Your level</span>
                <select value={level} onChange={(e) => setLevel(e.target.value)} className="rounded-lg border border-[#C9CCC4] bg-white px-2 py-1.5">
                  {LEVELS.map((l) => <option key={l} value={l}>{l || "Not stated"}</option>)}
                </select>
              </label>
            )}
          </div>

          {(chat?.documents?.length > 0) && (
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <span className="py-1 text-muted">In this conversation:</span>
              {chat.documents.map((d, i) => (
                <span key={`${d.name}-${i}`} className="inline-flex items-center gap-1 rounded-full bg-sand px-3 py-1 text-[#7A4A0C]">
                  [D{i + 1}] {d.name} · {Number(d.words).toLocaleString()} words
                  <button type="button" onClick={() => removeSavedDoc(i)} aria-label={`Remove ${d.name}`} className="ml-1 font-bold">×</button>
                </span>
              ))}
            </div>
          )}

          {messages.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-[#C9CCC4] bg-white p-6">
              <p className="font-semibold">Try one of these, or ask your own</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {EXAMPLES.map((e) => (
                  <button key={e} type="button" onClick={() => setText(e)} className="rounded-full border border-[#C9CCC4] bg-white px-3 py-1.5 text-left text-sm hover:border-brand">{e}</button>
                ))}
              </div>
              <p className="mt-4 text-sm text-muted">
                You can attach Word, PDF or Excel files and ask about them. Your documents stay private to your account and are sent to our AI provider only to answer your questions. If someone else wrote the work, get their permission first.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-5">
              {messages.map((m) =>
                m.role === "user" ? (
                  <div key={m.id || m.created_at} className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl bg-ink px-5 py-3.5 text-[15px] text-white">{m.content}</div>
                ) : (
                  <article key={m.id || m.created_at} className="rounded-2xl border border-line bg-white p-5 sm:p-6">
                    {m.meta?.kind === "clarify" && <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-brand">A few quick questions first</p>}
                    <Markdown text={m.content} anchorPrefix={`src-${m.id || "new"}`} />
                    {m.meta?.doc_note && <p className="mt-3 rounded-xl bg-sand px-4 py-2.5 text-sm text-[#7A4A0C]">{m.meta.doc_note}</p>}
                    {m.meta?.offer === "write" && (
                      <div className="mt-4 rounded-xl border-2 border-brand/30 bg-mint/50 p-4 text-sm">
                        <p className="font-semibold text-ink">Need the complete document?</p>
                        <p className="mt-1 text-ink-soft">
                          Complete my draft keeps your own text and fills the gaps, marking every new section. A Research Proposal is written in full,
                          with every reference checked, and exported to Word.
                        </p>
                        <Link href="/dashboard/write" className="mt-3 inline-block rounded-full bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark">See the options</Link>
                      </div>
                    )}
                    <Sources message={m} style={style} />
                  </article>
                )
              )}
              {busy && (
                <div className="rounded-2xl border border-line bg-white p-5 text-sm text-muted" aria-live="polite">
                  {WAIT[Math.min(WAIT.length - 1, Math.floor(seconds / 15))]}... {seconds}s
                </div>
              )}
            </div>
          )}

          <div ref={bottom} className="sticky bottom-0 mt-6 rounded-2xl border border-line bg-white/95 p-4 backdrop-blur">
            {(pendingDocs.length > 0 || chat?.documents?.length > 0) && !busy && !text && (
              <button type="button" onClick={() => setText(FEEDBACK_PROMPT)} className="mb-3 mr-2 rounded-full border border-brand px-4 py-1.5 text-sm font-semibold text-brand hover:bg-mint">
                Get critical feedback on my document
              </button>
            )}
            {lastAssistant?.meta?.kind === "clarify" && !busy && (
              <button type="button" onClick={() => send("Go ahead with your defaults.")} className="mb-3 rounded-full border border-brand px-4 py-1.5 text-sm font-semibold text-brand hover:bg-mint">
                Go ahead with the defaults
              </button>
            )}
            {pendingDocs.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-2 text-xs">
                {pendingDocs.map((d, i) => (
                  <span key={`${d.name}-${i}`} className="inline-flex items-center gap-1 rounded-full bg-sand px-3 py-1 text-[#7A4A0C]">
                    {d.name} · {d.words.toLocaleString()} words
                    <button type="button" onClick={() => setPendingDocs((list) => list.filter((_, j) => j !== i))} aria-label={`Remove ${d.name}`} className="ml-1 font-bold">×</button>
                  </span>
                ))}
              </div>
            )}
            <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <textarea rows={2} maxLength={QUESTION_CHARS} value={text} onChange={(e) => setText(e.target.value)} disabled={busy} className={field}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                placeholder={messages.length ? "Ask a follow-up, challenge a point, or ask for a change" : "Type your question"} aria-label="Your question" aria-describedby="question-length" />
              <div className="flex shrink-0 gap-2">
                <input ref={fileInput} type="file" accept={ACCEPTED} multiple onChange={addFiles} className="hidden" />
                <button type="button" onClick={() => fileInput.current?.click()} disabled={busy || reading} title="Attach Word, PDF or Excel files"
                  className="rounded-full border border-brand px-4 py-3 text-sm font-semibold text-brand hover:bg-mint disabled:opacity-50">
                  {reading ? "Reading..." : "Attach"}
                </button>
                <button type="submit" disabled={busy} className="rounded-full bg-brand px-6 py-3 text-base font-semibold text-white hover:bg-brand-dark disabled:cursor-wait disabled:opacity-70">
                  {busy ? "Working..." : "Ask"}
                </button>
              </div>
            </form>
            <div id="question-length">
              {text.length >= COUNT_FROM && (
                <p className="mt-2 text-xs text-muted">{text.length.toLocaleString("en-GB")} of {QUESTION_CHARS.toLocaleString("en-GB")} characters</p>
              )}
              {text.length >= QUESTION_CHARS && (
                <p role="status" className="mt-2 rounded-xl bg-sand px-4 py-3 text-sm text-[#7A4A0C]">
                  Your text has reached the 4,000-character limit, so anything after this point is left out. To get feedback on a longer piece, attach it as a Word or PDF file.
                </p>
              )}
            </div>
            <div aria-live="polite">
              {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error} <ReportLink error={error} topic="tools" /></p>}
              {limitHit && (
                <p role="alert" className="mt-3 rounded-xl bg-sand px-4 py-3 text-sm text-[#7A4A0C]">
                  {limitHit} <Link href="/pricing" className="font-semibold underline">See plans</Link>
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Workspace />
    </Suspense>
  );
}
