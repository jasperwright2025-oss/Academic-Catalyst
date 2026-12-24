import Link from "next/link";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import { SITE, whatsappHref } from "@/lib/site/content";

export const metadata = {
  title: "Using Academic Catalyst responsibly",
  description:
    "What Academic Catalyst does, what you must still do yourself, and how researchers, trainers, supervisors, consultants and students can use it within academic integrity rules.",
  alternates: { canonical: "/responsible-use" },
  openGraph: { title: "Using Academic Catalyst responsibly", url: `${SITE.url}/responsible-use` },
};

const WE_DO = [
  "Test topics, sharpen objectives, find real published studies and plan methods, with the reasons shown.",
  "Calculate sample sizes in code, with the working shown, so you can explain every number.",
  "Build references from database records and flag anything we could not confirm.",
  "Read a draft, one you are reviewing or your own, and say, as a demanding supervisor would, what is weak and what to fix first.",
  "Turn your own planning into a structured proposal or dissertation draft, with clear notes on where your own input must go.",
];

const YOU_DO = [
  "Choose the topic and make the decisions. The study is yours, and you must be able to defend every choice in it.",
  "Read and check every source before you cite it. A reference we found is a lead, not proof.",
  "Rewrite in your own words, and add your own experience, interpretation and voice wherever the draft marks it.",
  "Collect your own data. Practice data is for rehearsing analysis only and must never be submitted or presented as real.",
  "Follow your institution's rules on AI tools, and tell your supervisor how you used them where those rules ask you to.",
  "Sign your declaration of originality only when the work is complete and genuinely your own. We never write it for you.",
];

const PRACTITIONERS = [
  "Get permission from the author, the person who wrote the work, before you upload it. Tell them it will be processed by an AI service, and remove names and personal details that are not needed.",
  "Use a review to prepare your own feedback. The judgement, and any mark, must be yours.",
  "Label worked examples and practice data clearly when you teach with them, so that no one takes them for real findings.",
  "Tell clients and funders how the draft was prepared where their rules or your contract ask for it, and check every source and figure before you deliver.",
  "Do not write a student's assessed work for them. Use the tools to guide the student, not to replace them.",
];

const QUESTIONS = [
  [
    "Is using Academic Catalyst cheating?",
    "Not when you use it as intended: to plan, check and improve work that you then make your own. It becomes misconduct if you submit text you did not write or check as if it were entirely yours, where your institution does not allow that. Rules differ between universities, so read yours first.",
  ],
  [
    "Can I submit a proposal or draft from Academic Catalyst as it is?",
    "No. Every full document is a starting draft built on what you supplied. A proposal comes with a clarity note, and a dissertation draft with \"Your input\" notes, showing what you must check, personalise and rewrite. Treat it the way you would treat detailed notes from a supervisor.",
  ],
  [
    "What if my university does not allow AI-written text?",
    "Then use only the planning tools and the feedback, and write every sentence of your proposal yourself. Checking a topic, testing objectives or getting critical feedback on your own chapter is likely to be acceptable where AI-written text is not, but confirm with your supervisor.",
  ],
  [
    "Do you promise the work will pass a plagiarism or AI checker?",
    "No, and you should be wary of any service that does. Our aim is work you understand and can defend, not work that slips past a checker.",
  ],
];

export default function ResponsibleUsePage() {
  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 pb-24 pt-14 sm:pt-20">
        <p className="text-[13px] font-semibold uppercase tracking-wider text-brand">Responsible use</p>
        <h1 className="mt-3 font-serif text-5xl font-medium leading-[1.06] tracking-tight">
          A coach for your research, not a substitute for it.
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-ink-soft">
          This page explains what Academic Catalyst does, what you must still do yourself, and how to stay within your
          institution&apos;s academic integrity rules. Think of us as the supervisor who reads your work first and does not
          let weak points through, not as someone who does the work for you.
        </p>

        <section className="mt-14">
          <h2 className="font-serif text-3xl font-medium">What Academic Catalyst does</h2>
          <List items={WE_DO} />
        </section>

        <section className="mt-14">
          <h2 className="font-serif text-3xl font-medium">If you train, supervise or consult</h2>
          <List items={PRACTITIONERS} />
        </section>

        <section className="mt-14">
          <h2 className="font-serif text-3xl font-medium">What every author must still do and own</h2>
          <List items={YOU_DO} />
        </section>

        <section className="mt-14">
          <h2 className="font-serif text-3xl font-medium">Questions</h2>
          <div className="mt-6 divide-y divide-line border-y border-line">
            {QUESTIONS.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                  {q}
                  <span aria-hidden="true" className="text-brand transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 leading-relaxed text-ink-soft">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <p className="mt-12 text-sm text-muted">
          Supervisors, lecturers and trainers: if you would like to see how the tools work before you use or recommend them, message us on{" "}
          <a href={whatsappHref("Hello Academic Catalyst, I supervise or train researchers and would like to see how the tools work.")} className="font-semibold text-brand">WhatsApp</a>. The full rules are in
          our <Link href="/terms" className="font-semibold text-brand">Terms of Service</Link>.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}

function List({ items }) {
  return (
    <ul className="mt-6 space-y-3.5">
      {items.map((t) => (
        <li key={t} className="flex items-start gap-3 text-[16px] leading-relaxed">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" className="mt-1 flex-none">
            <circle cx="10" cy="10" r="9" fill="#E7EEFA" />
            <path d="M6 10.5l2.5 2.5L14 7.5" fill="none" stroke="#1F4FA8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}
