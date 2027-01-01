import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import { SITE, whatsappHref } from "@/lib/site/content";
import { GUIDES, getGuide } from "@/lib/guide/guides";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const g = getGuide(slug);
  if (!g) return {};
  return {
    title: g.title,
    description: g.summary,
    alternates: { canonical: `/guide/${g.slug}` },
    openGraph: { title: g.title, url: `${SITE.url}/guide/${g.slug}` },
  };
}

export default async function GuidePage({ params }) {
  const { slug } = await params;
  const g = getGuide(slug);
  if (!g) notFound();
  const next = g.next ? getGuide(g.next) : null;

  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-5 pb-24 pt-10 sm:px-6 sm:pt-16">
        <p className="text-sm text-muted">
          <Link href="/guide" className="font-semibold text-brand">User guide</Link> / {g.short}
        </p>
        <h1 className="mt-3 font-serif text-3xl font-medium leading-[1.12] tracking-tight sm:text-5xl">{g.title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-soft">{g.intro}</p>
        <p className="mt-3 text-sm text-muted">About {g.minutes} minutes · {g.steps.length} steps</p>

        <ol className="mt-10 space-y-12">
          {g.steps.map((s, i) => (
            <li key={s.title} className="border-t border-line pt-8">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand">Step {i + 1}</p>
              <h2 className="mt-1 font-serif text-2xl font-medium leading-snug">{s.title}</h2>
              <div className="mt-3 space-y-3 text-[16px] leading-relaxed text-ink-soft">
                {s.text.map((t) => (
                  <p key={t}>{t}</p>
                ))}
              </div>

              {s.sample ? (
                <div className="mt-5 rounded-2xl border border-[#F2A93B]/60 bg-[#FFF8EC] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#8A5A00]">What Grace typed</p>
                  <dl className="mt-3 space-y-3">
                    {s.sample.map(([label, value]) => (
                      <div key={label}>
                        <dt className="text-[13px] font-semibold text-ink">{label}</dt>
                        <dd className="mt-0.5 text-[15px] leading-relaxed text-ink-soft">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : null}

              {s.image ? (
                <figure className="mt-6">
                  <img
                    src={s.image}
                    alt={s.alt}
                    loading={i < 2 ? "eager" : "lazy"}
                    className={`mx-auto block h-auto rounded-2xl border border-line bg-white shadow-sm ${
                      s.wide ? "w-full max-w-md" : "w-full max-w-[300px]"
                    }`}
                  />
                  <figcaption className="mx-auto mt-2 max-w-md text-center text-[13px] text-muted">{s.alt}</figcaption>
                </figure>
              ) : null}
            </li>
          ))}
        </ol>

        {g.mistakes?.length ? (
          <section className="mt-14 rounded-2xl border border-line bg-white p-5">
            <h2 className="font-serif text-2xl font-medium">Common mistakes</h2>
            <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-ink-soft">
              {g.mistakes.map((m) => (
                <li key={m} className="flex gap-2">
                  <span aria-hidden="true" className="text-[#F2A93B]">•</span>
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {next ? (
            <Link href={`/guide/${next.slug}`} className="rounded-full bg-brand px-6 py-3 text-center font-semibold text-white hover:bg-brand-dark">
              Next guide: {next.short} →
            </Link>
          ) : (
            <Link href="/guide" className="rounded-full bg-brand px-6 py-3 text-center font-semibold text-white hover:bg-brand-dark">
              All guides →
            </Link>
          )}
          <a href={whatsappHref()} className="text-center font-semibold text-brand">Need help? Message us on WhatsApp</a>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
