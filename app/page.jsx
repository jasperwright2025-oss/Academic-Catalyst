import Link from "next/link";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import JourneyTabs from "@/components/site/JourneyTabs";
import PlanGrid from "@/components/site/PlanGrid";
import VideoEmbed from "@/components/site/VideoEmbed";
import { SITE, AUDIENCE_LINE, AUDIENCES, PLAN_GUIDE, SERVICES, JOURNEY, SINGLE_PRICES, SOCIAL, YOUTUBE_SHORTS, serviceHref } from "@/lib/site/content";

const EXAMPLE_SCORES = [
  ["Clarity", 4],
  ["Originality", 3],
  ["Relevance", 5],
  ["Feasibility", 4],
];

export default function HomePage() {
  const steps = JOURNEY.map((s) => ({
    n: s.step,
    name: s.name,
    tag: `${s.kind}${s.status === "soon" ? " · opening soon" : ""}`,
    intro: s.intro,
    features: s.features,
    href: serviceHref(s),
    cta: `About the ${s.name}`,
  }));

  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      <SiteHeader />
      <main>
        {/* Hero */}
        <section className="mx-auto flex max-w-6xl flex-wrap items-center gap-14 px-6 pb-20 pt-20 sm:pt-24">
          <div className="min-w-0 flex-[1_1_520px]">
            <p className="inline-flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wider text-brand">
              <span className="inline-block h-2 w-2 rounded-full bg-amber" aria-hidden="true" />
              Built by research practitioners, for practitioners
            </p>
            <h1 className="mt-5 font-serif text-5xl font-medium leading-[1.04] tracking-tight sm:text-6xl">{SITE.tagline}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-[19px]">
              Test topics, sharpen objectives, map the literature, plan methods and review drafts. Then turn a planned study
              into a formatted proposal, with every reference checked against live sources.
            </p>
            <p className="mt-4 max-w-xl font-semibold text-ink">{AUDIENCE_LINE}</p>
            <div className="mt-9 flex flex-wrap gap-3.5">
              <Link href="/register" className="rounded-full bg-brand px-6 py-4 text-base font-semibold text-white transition hover:bg-brand-dark">
                Check a topic free
              </Link>
              <Link href="#demo" className="rounded-full border border-[#C9CCC4] px-6 py-4 text-base font-semibold text-ink transition hover:border-ink">
                ▶ Watch the 90-second demo
              </Link>
            </div>
            <p className="mt-4 text-sm text-muted">Free account. Free topic and objective checks every month, and a free proposal preview.</p>
            <Link href="/tools/research-assistant" className="mt-5 inline-flex items-center gap-2 rounded-full bg-sand px-4 py-2 text-sm font-semibold text-[#7A4A0C] hover:bg-[#FBE7C6]">
              <span className="rounded-full bg-amber px-2 py-0.5 text-xs text-ink">New</span>
              Get critical feedback on a draft you are reviewing or writing →
            </Link>
          </div>

          <div className="min-w-0 flex-[1_1_420px]">
            <div className="rounded-[20px] border border-line bg-white p-7 shadow-[0_24px_48px_-32px_rgba(16,32,58,0.35)]">
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-semibold uppercase tracking-wider text-muted">Topic check · Example</p>
                <span className="rounded-full bg-mint px-2.5 py-1.5 text-xs font-semibold text-brand-dark">Ready to refine</span>
              </div>
              <p className="mt-4 font-serif text-[22px] leading-snug">Mobile money use and saving behaviour among market vendors in Mbale</p>
              <div className="mt-5 grid grid-cols-2 gap-3.5">
                {EXAMPLE_SCORES.map(([label, value]) => (
                  <div key={label} className="rounded-2xl border border-[#ECECE6] p-3.5">
                    <div className="flex justify-between text-sm font-semibold">
                      <span>{label}</span>
                      <span>{value}/5</span>
                    </div>
                    <div className="mt-2.5 h-1.5 rounded-full bg-[#EEF0EA]">
                      <div className="h-1.5 rounded-full bg-brand" style={{ width: `${value * 20}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                Suggested refinement: define savings as something you can measure, such as how often and how much, and limit the
                study to one market.
              </p>
            </div>
          </div>
        </section>

        {/* Who it is for */}
        <section id="who" className="mx-auto max-w-6xl scroll-mt-24 px-6 pb-20">
          <p className="text-[13px] font-semibold uppercase tracking-wider text-brand">Who it is for</p>
          <h2 className="mt-3 max-w-3xl font-serif text-4xl font-medium tracking-tight sm:text-[44px]">For everyone who does, teaches or supervises research</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCES.map((a) => (
              <div key={a.name} className="flex flex-col gap-3 rounded-[18px] border border-line bg-white p-6">
                <h3 className="font-serif text-2xl font-medium leading-tight">{a.name}</h3>
                <p className="text-[15px] leading-relaxed text-ink-soft">{a.body}</p>
                <Link href={a.link[1]} className="mt-auto text-sm font-semibold text-brand hover:text-brand-dark">{a.link[0]} →</Link>
              </div>
            ))}
          </div>
        </section>

        {/* Demo video */}
        <section id="demo" className="mx-auto max-w-5xl scroll-mt-24 px-6 pb-20">
          <p className="text-[13px] font-semibold uppercase tracking-wider text-brand">See it in action</p>
          <h2 className="mt-3 font-serif text-4xl font-medium tracking-tight sm:text-[44px]">From rough idea to full proposal in 90 seconds</h2>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            One sample topic, taken through all five steps to a formatted Word document.
          </p>
          <div className="mt-8">
            <VideoEmbed id="sGeh3ZX-kvg" poster="/demo-poster.jpg" title="How to write a research proposal in 5 steps with Academic Catalyst" />
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-line bg-white px-6 py-5">
            <p className="min-w-0 flex-[1_1_260px] text-[15px] leading-relaxed text-ink-soft">
              <span className="font-semibold text-ink">See how it works in under a minute.</span> Short videos on objectives, sampling,
              literature gaps and more, plus weekly tips on our channels.
            </p>
            <a
              href={YOUTUBE_SHORTS}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              Watch the short videos
            </a>
            <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold">
              {SOCIAL.filter((s) => s.name !== "YouTube").map((s) => (
                <li key={s.name}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                    {s.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>


        {/* New: research assistant and feedback on finished work */}
        <section id="new">
          <div className="mx-auto flex max-w-6xl flex-wrap items-start gap-12 px-6 py-20 sm:py-24">
            <div className="min-w-0 flex-[1_1_460px]">
              <p className="text-[13px] font-semibold uppercase tracking-wider text-brand">New · Research Assistant</p>
              <h2 className="mt-3 font-serif text-4xl font-medium tracking-tight sm:text-[44px]">Ask anything. Get the feedback a supervisor would give.</h2>
              <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-ink-soft">
                Not every question fits a form. Type yours in plain words, or attach a proposal, report or chapter, one you are reviewing or your
                own, and ask what is weak. You get an honest read, with every point tied to the document.
              </p>
              <ul className="mt-7 space-y-3.5 text-[15px] leading-relaxed">
                {[
                  ["Critical feedback on finished work", "What works, what is weak, and the three things to fix first."],
                  ["Sources you can trust", "Each one labelled: checked in a scholarly database, found in a web search, or not confirmed."],
                  ["It asks before it guesses", "Up to three short questions when a detail matters, or tell it to go ahead."],
                  ["Change any result", "Every planning tool now takes requests such as \"use three objectives only\"."],
                  ["Your citation style", "APA 7th, Harvard, Chicago, MLA or IEEE."],
                ].map(([title, body]) => (
                  <li key={title} className="flex items-start gap-3">
                    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" className="mt-0.5 flex-none">
                      <circle cx="10" cy="10" r="9" fill="#E7EEFA" />
                      <path d="M6 10.5l2.5 2.5L14 7.5" fill="none" stroke="#1F4FA8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span><span className="font-semibold text-ink">{title}.</span> {body}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link href="/register" className="rounded-full bg-brand px-6 py-4 font-semibold text-white transition hover:bg-brand-dark">Try it free</Link>
                <Link href="/tools/research-assistant" className="font-semibold text-brand hover:text-brand-dark">How it works →</Link>
                <span className="text-sm text-muted">10 free questions a month</span>
              </div>
            </div>

            <div className="min-w-0 flex-[1_1_400px] rounded-[20px] border border-line bg-white p-6 shadow-[0_24px_48px_-32px_rgba(16,32,58,0.35)]">
              <p className="text-[13px] font-semibold uppercase tracking-wider text-muted">Review of a proposal · Example</p>
              <div className="mt-4 ml-auto max-w-[85%] rounded-2xl bg-ink px-4 py-3 text-sm text-white">
                I am reviewing this proposal, with the author&apos;s permission [Proposal.docx]. What should I raise first?
              </div>
              <div className="mt-4 rounded-2xl border border-line bg-paper p-4 text-sm leading-relaxed text-ink-soft">
                <p className="font-semibold text-ink">Overall: a clear topic, but the problem statement does not yet show a gap.</p>
                <p className="mt-2"><span className="font-semibold text-ink">Fix first:</span></p>
                <ol className="mt-1 list-decimal space-y-1 pl-5">
                  <li>The problem statement describes the situation but never says what is unknown [D1].</li>
                  <li>Objective 3 asks about attitudes, but the methods only count transactions [D1].</li>
                  <li>Two figures have no source. Add one or remove them.</li>
                </ol>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full bg-sand px-2.5 py-1 font-semibold text-[#7A4A0C]">Attached document</span>
                  <span className="rounded-full bg-mint px-2.5 py-1 font-semibold text-brand-dark">Checked: scholarly record</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Journey */}
        <section id="how" className="border-y border-line bg-white">
          <div className="mx-auto max-w-6xl px-6 py-20 sm:py-24">
            <p className="text-[13px] font-semibold uppercase tracking-wider text-brand">How it works</p>
            <h2 className="mt-3 max-w-2xl font-serif text-4xl font-medium tracking-tight sm:text-[44px]">Five steps. Each one feeds the next.</h2>
            <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
              Whatever you build in one step carries forward, so the full proposal starts from your own thinking, not a blank page.
            </p>
            <JourneyTabs steps={steps} />
          </div>
        </section>

        {/* Services */}
        <section id="services" className="mx-auto max-w-6xl px-6 py-20 sm:py-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[13px] font-semibold uppercase tracking-wider text-brand">Services</p>
              <h2 className="mt-3 font-serif text-4xl font-medium tracking-tight sm:text-[44px]">Everything a research project needs</h2>
            </div>
            <Link href="/pricing" className="font-semibold text-brand hover:text-brand-dark">Compare prices →</Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <Link
                key={s.slug}
                href={serviceHref(s)}
                className="group flex min-h-48 flex-col gap-3 rounded-[18px] border border-line bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#C9CCC4] hover:shadow-lg"
              >
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                  <span className={s.group === "tools" ? "text-brand" : "text-[#9A5B10]"}>{s.kind}</span>
                  {s.status === "soon" && <span className="rounded-full bg-sand px-2 py-0.5 text-[11px] normal-case tracking-normal text-[#7A4A0C]">Opening soon</span>}
                </span>
                <span className="font-serif text-2xl font-medium leading-tight">{s.name}</span>
                <span className="text-[15px] leading-relaxed text-ink-soft">{s.short}</span>
                {s.authorship && <span className="text-sm leading-relaxed text-muted">{s.authorship}</span>}
                <span className="mt-auto text-sm font-semibold text-brand">{s.price}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Trust */}
        <section className="bg-ink text-white">
          <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-3">
            {[
              ["References you can check", "Every source is found and confirmed during writing. Anything that could not be fully confirmed is flagged for you, never hidden."],
              ["Your institution's rules", "Length, structure and citation style follow your institution's guidelines wherever they can be found."],
              ["Made to be yours", "A plain-language clarity note explains the reasoning and shows exactly where to add your own experience and data."],
            ].map(([title, body]) => (
              <div key={title}>
                <h3 className="font-serif text-[26px] font-medium">{title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-[#C7CFDC]">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="mx-auto max-w-6xl px-6 py-20 sm:py-24">
          <p className="text-[13px] font-semibold uppercase tracking-wider text-brand">Pricing</p>
          <h2 className="mt-3 max-w-3xl font-serif text-4xl font-medium tracking-tight sm:text-[44px]">Start free. Pay when you need the full document.</h2>
          <p className="mt-4 max-w-3xl text-[17px] leading-relaxed text-ink-soft">{PLAN_GUIDE}</p>
          <PlanGrid />
          <p className="mt-5 text-sm text-muted">{SINGLE_PRICES} {SITE.payment} Outside Uganda? <a href="/pay-with-usdt" className="font-semibold text-brand hover:underline">How to pay with USDT</a>.</p>
        </section>

        {/* Closing call to action */}
        <section className="mx-auto max-w-6xl px-6 pb-24">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-mint px-8 py-14 sm:px-10">
            <div className="min-w-0 flex-[1_1_420px]">
              <h2 className="font-serif text-4xl font-medium tracking-tight">See your proposal before you pay.</h2>
              <p className="mt-3 text-[17px] text-[#2D3B52]">Every new account gets one free proposal preview: the introduction and objectives in full.</p>
            </div>
            <Link href="/register" className="rounded-full bg-ink px-7 py-4 text-base font-semibold text-white hover:bg-[#1c3156]">
              Create a free account
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
