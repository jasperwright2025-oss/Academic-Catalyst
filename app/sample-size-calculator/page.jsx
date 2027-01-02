import Link from "next/link";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import SampleSizeCalculator from "@/components/site/SampleSizeCalculator";
import { SITE } from "@/lib/site/content";

export const metadata = {
  title: "Free sample size calculator: Krejcie and Morgan table, Cochran and Yamane",
  description:
    "Free sample size calculator with the full Krejcie and Morgan table. Enter your population to get Krejcie and Morgan, Cochran and Yamane sample sizes with the working shown. No sign-up.",
  alternates: { canonical: "/sample-size-calculator" },
  openGraph: { title: "Free sample size calculator and Krejcie and Morgan table", url: `${SITE.url}/sample-size-calculator` },
};

// Population sizes as listed in Krejcie and Morgan (1970), Table 1. Values are calculated from their formula.
const TABLE_N = [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200, 210, 220, 230, 240, 250, 260, 270, 280, 290, 300, 320, 340, 360, 380, 400, 420, 440, 460, 480, 500, 550, 600, 650, 700, 750, 800, 850, 900, 950, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900, 2000, 2200, 2400, 2600, 2800, 3000, 3500, 4000, 4500, 5000, 6000, 7000, 8000, 9000, 10000, 15000, 20000, 30000, 40000, 50000, 75000, 100000, 1000000];
// The published table rounds to the nearest whole number; the calculator above rounds up, to be safe.
const km = (N) => Math.round((3.841 * N * 0.25) / (0.0025 * (N - 1) + 3.841 * 0.25));

const FAQ = [
  ["What sample size do I need for a population of 200?", "132 completed responses, using Krejcie and Morgan at 95% confidence and a 5% margin of error. Cochran with the finite population correction gives the same, and Yamane gives 134."],
  ["What if I cannot count my population?", "Use Cochran's formula for a large or unknown population. At 95% confidence, a 5% margin of error and a proportion of 0.5, it gives 385 completed responses."],
  ["Should I divide by the response rate?", "Yes, if you expect some people not to respond. Divide the sample size by the expected response rate: 385 at an 80% response rate means inviting 482."],
  ["Does this work for interviews?", "No. These formulas are for surveys with random selection. Qualitative interviews are usually planned around saturation, the point where new interviews stop adding new ideas."],
];

export default function Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-5 py-12">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <h1 className="text-3xl font-bold sm:text-4xl">Free sample size calculator</h1>
        <p className="mt-4 text-lg text-ink-soft">
          Enter your population and get the Krejcie and Morgan, Cochran and Yamane sample sizes, with the working shown so you can copy it into your methodology. No sign-up. For a population of 200 you need 132; for 1,000, 278; even for a million, 384.
        </p>
        <div className="mt-8"><SampleSizeCalculator /></div>

        <h2 className="mt-12 text-2xl font-bold">Krejcie and Morgan table</h2>
        <p className="mt-2 text-[15px] text-ink-soft">N is the population, S the sample size, at 95% confidence and a 5% margin of error (Krejcie and Morgan, 1970). Values are calculated from their formula and rounded to the nearest whole number, as in the published table; a value can differ by 1 from some printed copies. The calculator above rounds up, so it can give 1 more.</p>
        <div className="mt-4 grid grid-cols-2 gap-x-6 text-sm sm:grid-cols-4">
          {TABLE_N.map((n) => (
            <div key={n} className="flex justify-between border-b border-line py-1">
              <span>N = {n.toLocaleString("en-GB")}</span><span className="font-semibold">S = {km(n)}</span>
            </div>
          ))}
        </div>

        <h2 className="mt-12 text-2xl font-bold">Questions</h2>
        <div className="mt-4 space-y-5">
          {FAQ.map(([q, a]) => (
            <div key={q}><h3 className="font-semibold">{q}</h3><p className="mt-1 text-[15px] text-ink-soft">{a}</p></div>
          ))}
        </div>

        <p className="mt-10 text-[15px]">
          Want the full method explained? Read <Link className="text-brand underline" href="/blog/how-to-calculate-sample-size-krejcie-and-morgan">how to calculate sample size with Krejcie and Morgan</Link>, or justify your whole methodology with the <Link className="text-brand underline" href="/tools/methodology">Methodology Builder</Link>.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
