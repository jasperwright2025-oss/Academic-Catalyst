"use client";
import { useEffect, useState } from "react";
import { track } from "@vercel/analytics";
import { shareQuery } from "@/lib/site/shareScore";
import { SITE } from "@/lib/site/content";

// "Share my score" under a Topic Validator result. The link carries the four scores (not the topic)
// and, for signed-in students, their referral code. WhatsApp shows the branded score card as the preview.
export default function ShareScore({ output, signedIn }) {
  const [referral, setReferral] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    fetch("/api/referral", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => live && d?.code && setReferral(d))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [signedIn]);

  const query = shareQuery(output, referral?.code);
  if (!/(^|&)c=\d/.test(query)) return null;
  const url = `${SITE.url}/share/score?${query}&utm_source=share&utm_medium=referral&utm_campaign=score-share`;
  const message = `I checked my research topic on Academic Catalyst. See my scores, then check yours free: ${url}`;

  const log = (how) => {
    try {
      track("score_share", { how, referral: Boolean(referral?.code) });
    } catch {
      // never block sharing
    }
  };

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
      log("copy");
    } catch {
      // clipboard blocked
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-white p-6">
      <h3 className="font-bold">Share my score</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
        Send your scores to a colleague or your research team. Only the scores are shared, never your topic.
        {referral?.code &&
          ` When someone signs up through your link and uses a planning tool, you get one extra free proposal preview (up to ${referral.per_month} a month, while this month's places last).`}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => log("whatsapp")}
          className="rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Share on WhatsApp
        </a>
        <button type="button" onClick={copy} className="rounded-full border border-line px-5 py-3 text-sm font-semibold hover:border-brand">
          {copied ? "Link copied" : "Copy link"}
        </button>
      </div>
      {referral?.rewarded > 0 && (
        <p className="mt-3 text-sm font-semibold text-brand">
          You have earned {referral.rewarded} extra {referral.rewarded === 1 ? "preview" : "previews"} so far.
        </p>
      )}
    </div>
  );
}
