import Link from "next/link";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import { SITE, whatsappHref } from "@/lib/site/content";
import { GUIDES, SAMPLE_PERSON } from "@/lib/guide/guides";

export const metadata = {
  title: "User guide: how to use Academic Catalyst, step by step",
  description:
    "Step-by-step guides with real screenshots and sample entries, from creating your account to your finished result, for every Academic Catalyst tool and service.",
  alternates: { canonical: "/guide" },
  openGraph: { title: "Academic Catalyst user guide", url: `${SITE.url}/guide` },
};

export default function GuideIndexPage() {
  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 pb-24 pt-14 sm:pt-20">
        <p className="text-[13px] font-semibold uppercase tracking-wider text-brand">User guide</p>
        <h1 className="mt-3 font-serif text-4xl font-medium leading-[1.1] tracking-tight sm:text-5xl">
          How to use Academic Catalyst, step by step
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-ink-soft">
          Each guide takes you from the first screen to the finished result. Every picture is a real screen from the site,
          and every step shows exactly what to type.
        </p>

        <div className="mt-8 rounded-2xl border border-line bg-white p-5">
          <p className="text-sm font-semibold text-ink">Meet our sample user</p>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
            The guides follow {SAMPLE_PERSON.name}, a Master of Public Health student at Busitema University, working on the
            topic &ldquo;
            {SAMPLE_PERSON.topic}&rdquo;. Grace is an example, not a real client. Type your own details wherever she types hers.
          </p>
        </div>

        <ol className="mt-10 space-y-4">
          {GUIDES.map((g, i) => (
            <li key={g.slug}>
              <Link
                href={`/guide/${g.slug}`}
                className="block rounded-2xl border border-line bg-white p-5 transition hover:border-brand"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                  Guide {i + 1} · about {g.minutes} minutes
                </p>
                <p className="mt-1 font-serif text-2xl font-medium text-ink">{g.short}</p>
                <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">{g.summary}</p>
              </Link>
            </li>
          ))}
        </ol>

        <p className="mt-8 text-[15px] leading-relaxed text-ink-soft">
          Guides for the other tools and services are being added. Stuck on something in the meantime?{" "}
          <a href={whatsappHref()} className="font-semibold text-brand">Message us on WhatsApp</a>.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
