"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { refineToolRun, isUnauthorized, isLimitReached } from "@/lib/api/client";
import ReportLink from "@/components/app/ReportLink";

// Quick suggestions fill the box; the user can edit them before sending.
const SUGGESTIONS = {
  "topic-validator": ["Narrow the scope to one district", "Suggest titles for a qualitative study", "Find more recent studies", "Use simpler wording"],
  "smart-objectives": ["Use three objectives only", "Make them suit a qualitative study", "Add a hypothesis for each", "Use simpler wording"],
  methodology: ["Switch to mixed methods", "Make it fully qualitative", "Add more detail on ethics", "Explain it more simply"],
  "literature-review": ["Group the studies into fewer themes", "Make the synthesis more critical", "Shorten each theme", "Link the gaps to my setting"],
};

const field =
  "w-full rounded-xl border border-[#C9CCC4] bg-white px-3.5 py-3 text-[15px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-[#BFE0D6] disabled:opacity-60";

export default function RefineBar({ slug, run, usage, onRefined }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [limitHit, setLimitHit] = useState(false);

  useEffect(() => {
    if (!busy) return;
    setSeconds(0);
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [busy]);

  if (!run?.id) return null;

  async function send(event) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setLimitHit(false);
    if (text.trim().length < 3) {
      setError("Please say what you would like changed.");
      return;
    }
    setBusy(true);
    try {
      const data = await refineToolRun(slug, run.id, text.trim());
      setText("");
      onRefined?.(data.run, data.refine_usage);
    } catch (err) {
      if (isUnauthorized(err)) window.location.href = "/login";
      else if (isLimitReached(err)) setLimitHit(true);
      else setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const left = usage && !usage.unlimited ? `${usage.remaining} of ${usage.limit} free changes left this month` : "";
  const note = run.output?.change_note;

  return (
    <div className="rounded-2xl border-2 border-brand/30 bg-mint/40 p-5 sm:p-6">
      {note && (
        <p className="mb-4 rounded-xl bg-white px-4 py-3 text-sm text-ink-soft">
          <span className="font-semibold text-ink">What changed: </span>{note}
        </p>
      )}
      <form onSubmit={send} noValidate>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <label htmlFor="refine" className="text-base font-semibold">Not quite right? Ask for a change</label>
          {left && <span className="text-xs text-muted">{left}</span>}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {(SUGGESTIONS[slug] || []).map((s) => (
            <button key={s} type="button" disabled={busy} onClick={() => setText(s)}
              className="rounded-full border border-[#C9CCC4] bg-white px-3 py-1.5 text-sm hover:border-brand disabled:opacity-60">
              {s}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <textarea id="refine" rows={2} maxLength={600} value={text} onChange={(e) => setText(e.target.value)} disabled={busy} className={field}
            placeholder="For example: my supervisor wants the study limited to secondary schools in Mbale" />
          <button type="submit" disabled={busy} className="shrink-0 rounded-full bg-brand px-6 py-3 text-base font-semibold text-white transition hover:bg-brand-dark disabled:cursor-wait disabled:opacity-70 sm:self-end">
            {busy ? `Revising... ${seconds}s` : "Revise"}
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">
          {busy ? "This usually takes under a minute. Please keep this page open." : "Your earlier version stays in Your recent results. The newest version is the one carried into your proposal."}
        </p>
        <div aria-live="polite">
          {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error} <ReportLink error={error} topic="tools" /></p>}
          {limitHit && (
            <p role="alert" className="mt-3 rounded-xl bg-sand px-4 py-3 text-sm text-[#7A4A0C]">
              You have used this month&apos;s free changes for this tool. They reset on the 1st, or{" "}
              <Link href="/pricing" className="font-semibold underline">choose a plan</Link> for unlimited changes.
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
