import Link from "next/link";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import { SITE } from "@/lib/site/content";
import { readScores, VERDICTS } from "@/lib/site/shareScore";

// The page a shared score link opens. It shows the four scores (never the topic)
// and invites the reader to check their own topic free.

function imageQuery(scores, verdict) {
  const p = new URLSearchParams();
  for (const s of scores) if (s.score) p.set(s.key, String(s.score));
  if (verdict) p.set("v", verdict);
  return p.toString();
}

export async function generateMetadata({ searchParams }) {
  const { scores, verdict } = readScores(await searchParams);
  const title = "How does your research topic score?";
  const description = "A colleague checked their topic for clarity, originality, relevance and feasibility. Check yours free in about two minutes.";
  const image = `${SITE.url}/share/score/image?${imageQuery(scores, verdict)}`;
  return {
    title,
    description,
    robots: { index: false, follow: true },
    openGraph: { title, description, url: `${SITE.url}/share/score`, images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function ShareScorePage({ searchParams }) {
  const { scores, verdict, ref, valid } = readScores(await searchParams);
  const tryHref = `/tools/topic-validator${ref ? `?ref=${ref}` : ""}`;

  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 pb-24 pt-14 sm:pt-20">
        <p className="text-[13px] font-semibold uppercase tracking-wider text-brand">Topic Validator</p>
        <h1 className="mt-3 font-serif text-5xl font-medium leading-[1.06] tracking-tight">
          {valid ? "A colleague checked their research topic." : "Check your research topic."}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-soft">
          Every topic is tested on four things reviewers look for. Here is how theirs scored.
        </p>

        {valid && (
          <div className="mt-8 rounded-2xl border border-line bg-white p-6">
            {verdict && <span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-brand-dark">{VERDICTS[verdict]}</span>}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {scores.map((s) => (
                <div key={s.key} className="rounded-2xl border border-[#ECECE6] bg-paper p-5">
                  <div className="flex items-baseline justify-between">
                    <span className="font-bold">{s.name}</span>
                    <span className="font-serif text-2xl">{s.score}<span className="text-sm text-muted">/5</span></span>
                  </div>
                  <div className="mt-2.5 h-1.5 rounded-full bg-[#EEF0EA]">
                    <div className="h-1.5 rounded-full bg-brand" style={{ width: `${s.score * 20}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-10 rounded-3xl bg-ink px-8 py-10 text-white">
          <h2 className="font-serif text-3xl font-medium">How would your topic do?</h2>
          <p className="mt-2 text-[#C7CFDC]">
            Paste your topic and get a score for clarity, originality, relevance and feasibility, the closest existing studies and
            three sharper titles. One check is free without an account.
          </p>
          <Link href={tryHref} className="mt-6 inline-block rounded-full bg-white px-6 py-4 font-semibold text-ink hover:bg-mint">
            Check my topic free
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
