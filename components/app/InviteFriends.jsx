"use client";
import { useEffect, useState } from "react";
import { track } from "@vercel/analytics";
import { SITE } from "@/lib/site/content";

// Dashboard card with the student's personal invite link. A friend who signs up through it and
// runs a planning tool earns the student one extra free proposal preview (rules in lib/referrals.js).
export default function InviteFriends() {
  const [referral, setReferral] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let live = true;
    fetch("/api/referral", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => live && d?.code && setReferral(d))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  if (!referral) return null;

  const url = `${SITE.url}/?ref=${referral.code}&utm_source=share&utm_medium=referral&utm_campaign=invite`;
  const message = `I use Academic Catalyst to plan my research: free tools to test a topic, set objectives and plan methods. Try it here: ${url}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      track("invite_share", { how: "copy" });
    } catch {
      // clipboard blocked: the link is still shown below
    }
  };

  return (
    <section aria-labelledby="invite" className="mt-6 rounded-2xl border border-line bg-white p-6">
      <h2 id="invite" className="text-[17px] font-bold">Invite a classmate</h2>
      <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft">
        When a friend signs up through your link and uses a planning tool, you get one extra free proposal preview (up to{" "}
        {referral.per_month} a month, while this month&apos;s places last).
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("invite_share", { how: "whatsapp" })}
          className="rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Share on WhatsApp
        </a>
        <button type="button" onClick={copy} className="rounded-full border border-line px-5 py-3 text-sm font-semibold hover:border-brand">
          {copied ? "Link copied" : "Copy my link"}
        </button>
        <span className="min-w-0 break-all text-[13px] text-muted">{url}</span>
      </div>
      {referral.rewarded > 0 && (
        <p className="mt-3 text-sm font-semibold text-brand">
          You have earned {referral.rewarded} extra {referral.rewarded === 1 ? "preview" : "previews"} so far.
        </p>
      )}
    </section>
  );
}
