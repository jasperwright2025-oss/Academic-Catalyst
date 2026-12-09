"use client";

import Link from "next/link";
import { track } from "@vercel/analytics";

// "Next step: your dissertation" box under the download buttons of an unlocked research proposal
// (Simon's decision of 8 Dec 2026; prices unchanged). The price comes from the server catalog
// through /api/documents/[id] (offer), and the launch line from the billing status.
export default function DissertationNextStep({ offer, launchEligible }) {
  if (!offer) return null;
  const price = offer.ugx
    ? `UGX ${Number(offer.ugx).toLocaleString("en-US")}/= (USD ${offer.usd})`
    : `USD ${offer.usd}`;
  return (
    <section className="mt-4 rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700">
      <h3 className="font-semibold text-slate-900">Next step: your dissertation</h3>
      <p className="mt-1">
        When your field data is in, Academic Catalyst can turn your proposal and data into a structured Dissertation
        Draft Report for you to finish, check and make your own, under your institution&apos;s rules.
      </p>
      <p className="mt-2 font-medium">
        {offer.levelLabel}: {price}
      </p>
      {launchEligible && (
        <p className="mt-1 text-brand">Launch offer: half price on your first single purchase for our first 10 clients.</p>
      )}
      <Link
        href="/pricing?from=proposal-box#dissertation"
        onClick={() => {
          try {
            track("dissertation_box_click", { level: offer.level });
          } catch {
            // analytics must never block the user
          }
        }}
        className="mt-2 inline-block font-semibold text-brand hover:text-brand-dark"
      >
        See the Dissertation Draft Report
      </Link>
    </section>
  );
}
