// Website content: services, the five-step journey and plans.
// Edit the text here; every page that shows it updates.
// status "live" = available now; "soon" = shown on the site, opening shortly.

export const SITE = {
  name: "Academic Catalyst",
  url: "https://academic-catalyst.app",
  tagline: "From a rough idea to a proposal you can defend.",
  description:
    "Plan, review and teach research. For researchers, trainers, supervisors and consultants, and for students planning their own studies: test topics, sharpen objectives, map the literature, plan methods, review drafts and prepare formatted proposals with checked references.",
  payment: "Pay by MTN or Airtel mobile money, or USDT.",
  whatsapp: "256784335273",
};

// Official social media channels, shown in the footer and on the home page.
export const SOCIAL = [
  { name: "YouTube", href: "https://www.youtube.com/@academic_catalyst" },
  { name: "Facebook", href: "https://www.facebook.com/profile.php?id=61596527091863" },
  { name: "LinkedIn", href: "https://www.linkedin.com/company/145408765/" },
  { name: "X", href: "https://x.com/AcadCatalyst" },
];
export const YOUTUBE_SHORTS = "https://www.youtube.com/@academic_catalyst/shorts";

// Click-to-chat link for the WhatsApp Business number, with a friendly opening message.
export const whatsappHref = (text = "Hello Academic Catalyst, I have a question about my research.") =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

// Who the site is for. Built by research practitioners, for practitioners (Simon, 24 Dec 2026).
// Standing rule: name researchers, trainers, supervisors and consultants first and students last, and
// keep students visible. Never describe the service as writing a student's work.
export const AUDIENCE_LINE = "For researchers, trainers, supervisors, consultants and students.";
export const AUDIENCES = [
  {
    name: "Researchers and consultants",
    body: "Plan feasibility, viability and pilot studies, test instruments before fieldwork, and prepare proposals for clients and funders.",
    link: ["See the Research Proposal", "/services/research-proposal"],
  },
  {
    name: "Lecturers and research trainers",
    body: "Prepare classes and workshops: worked examples of topics, objectives and methods, and practice data for teaching analysis.",
    link: ["See the Practice Data Pack", "/services/data-simulation"],
  },
  {
    name: "Supervisors and examiners",
    body: "Review a student's proposal before you meet: a scorecard, section-by-section feedback, a reference check and the questions a panel is likely to ask.",
    link: ["See how a review works", "/tools/research-assistant"],
  },
  {
    name: "Students",
    body: "Plan your own study under your institution's rules: test the topic, get critical feedback, and work from drafts that you check, revise and finish yourself.",
    link: ["Start with your topic", "/tools/topic-validator"],
  },
];

export const SERVICES = [
  {
    slug: "topic-validator",
    group: "tools",
    kind: "Free tool",
    step: 1,
    status: "live",
    name: "Topic Validator",
    short: "Check that a topic is clear, original, relevant and feasible.",
    headline: "Find out if your topic will hold up, before you write a word.",
    intro:
      "Paste a topic or working title, your own or one you are advising on. You get an honest check on four tests, the closest existing studies, and stronger titles to choose from.",
    price: "3 free checks a month",
    features: [
      "A score out of five for clarity, originality, relevance and feasibility, each with the reasons behind it",
      "The closest existing studies, with real links",
      "Three sharper titles and the red flags to avoid",
      "Not quite right? Ask for a change in your own words instead of starting again (two free changes a month)",
    ],
    how: [
      ["Paste your topic", "Add your level and institution if you know them. They sharpen the feasibility check."],
      ["We search and score", "Published studies are searched and the topic is tested against the four criteria."],
      ["Refine and move on", "Pick a title and carry it straight into the SMART Objectives Builder."],
    ],
    note: "Originality is reported as what our searches found. No tool can prove that a topic has never been studied.",
    next: "smart-objectives",
    faq: [
      ["What makes a good research topic?", "A good topic passes four tests. It is clear (a reader knows exactly what you will study), original (it adds something, even if only a new setting or group), relevant (someone will use the answer) and feasible (you can finish it with the time, money and access you have)."],
      ["How do I know if my topic has already been studied?", "Search published research for your main variables, your population and your setting. Finding a close study is not the end of your topic: the same question in a new country, sector or group, or with a different method, can still be a genuine gap. The Topic Validator shows the closest studies it finds, with links, so you can see where your work would fit."],
      ["How long should a research title be?", "Most university guides ask for a title that names the main variables, the population and the setting, and nothing else. In practice that often comes to about 12 to 20 words. Your institution's guidelines come first if they set a limit."],
      ["Can I check my topic without an account?", "Yes. You can run one check on this page without signing up. A free account gives you three checks a month, and two changes to each result."],
    ],
  },
  {
    slug: "smart-objectives",
    group: "tools",
    kind: "Free tool",
    step: 2,
    status: "live",
    name: "SMART Objectives Builder",
    short: "Focused objectives and research questions from a broad idea.",
    headline: "Turn a broad topic into objectives that stand up to review.",
    intro:
      "Start from your topic. You get a general objective, three to five specific objectives tested against the SMART criteria, and the research questions that go with them.",
    price: "3 free uses a month",
    features: [
      "A general objective and three to five specific objectives",
      "A SMART check for every objective: specific, measurable, achievable, relevant and time-bound",
      "Matching research questions, with optional hypotheses",
      "A table linking each objective to its question and its method",
      "Not quite right? Ask for a change in your own words instead of starting again (two free changes a month)",
    ],
    how: [
      ["Bring your topic", "Type it in, or carry it over from the Topic Validator."],
      ["Review the objectives", "Each objective is tested and the weak points are shown, not hidden."],
      ["Keep what works", "Edit, regenerate one objective, then move on to the literature."],
    ],
    next: "literature-review",
    faq: [
      ["How many objectives should a master's proposal have?", "Most master's proposals have one general objective and three to five specific objectives. Fewer than three often leaves the study thin; more than five is hard to answer well in the time a master's allows. Check your department's guidelines, as some set an exact number."],
      ["What is the difference between a general objective and specific objectives?", "The general objective states what the whole study sets out to achieve, usually in one sentence. The specific objectives break it into the separate parts you will actually measure or explore, and together they should add up to the general objective."],
      ["Should every objective have its own research question?", "Yes. Each specific objective should have one matching research question (or hypothesis), and each question should have a method that can answer it. Examiners call this the golden thread, and a broken link in it is likely to be questioned at your defence."],
      ["Which verbs should I use in research objectives?", "Use verbs that describe something you can observe or measure: establish, assess, examine, determine, compare. Avoid verbs such as understand, know, appreciate or study, because no one can check whether you achieved them."],
    ],
  },
  {
    slug: "literature-review",
    group: "tools",
    kind: "Free tool",
    step: 3,
    status: "live",
    name: "Literature Review Assistant",
    short: "Search real papers and build a synthesis matrix.",
    headline: "See what the evidence says, with sources you can open.",
    intro:
      "Search published research by question, read what each study found, and build a synthesis matrix that turns into your literature review.",
    price: "Free searching; 3 free evidence summaries a month",
    features: [
      "Search more than 250 million published works by research question, free",
      "An evidence summary by theme that cites the studies it draws on",
      "A synthesis matrix of aims, methods, settings, findings and gaps",
      "References built from the database records, in APA, RIS or BibTeX",
      "References in APA 7th, Harvard, Chicago, MLA or IEEE, ready to copy",
      "Not quite right? Ask for a change in your own words instead of starting again (two free changes a month)",
    ],
    how: [
      ["Ask a question", "Use your research question, or one of your objectives."],
      ["Read the evidence", "Open each paper, see its key finding, and keep the ones that matter."],
      ["Build the matrix", "Your selected studies become a matrix and a reference list."],
    ],
    next: "methodology",
    faq: [
      ["How many references should a research proposal have?", "There is no fixed number; it depends on your level, field and institution. As a guide, our sample master's proposal cites 38 references. What examiners look at more closely is whether the sources are recent, relevant and actually support the point you cite them for."],
      ["How recent should my sources be?", "Many supervisors expect most empirical studies to come from roughly the last five to ten years. Older work is fine for theories and classic studies, as long as you also show what recent research says."],
      ["What is a synthesis matrix?", "A table with one row per study and columns for its aim, method, setting, findings and gaps. It lets you compare studies side by side, so your review is organised by theme and argument rather than written as one summary after another."],
      ["Are the references real?", "Yes. Every reference is built from a record in a database of more than 250 million published works, with a link you can open. You should still read each source and check it yourself before you cite it."],
    ],
  },
  {
    slug: "methodology",
    group: "tools",
    kind: "Free tool",
    step: 4,
    status: "live",
    name: "Methodology Builder",
    short: "Design, sampling, instruments and analysis, planned for you.",
    headline: "A complete methodology plan, with the working shown.",
    intro:
      "From your objectives to a full plan: research design, population, sampling, instruments, analysis by objective, validity and ethics.",
    price: "3 free plans a month",
    features: [
      "Research philosophy and design, with the reasons for each choice",
      "Sample size by Yamane, Krejcie and Morgan or Cochran, calculated with the working shown",
      "Data collection instruments matched to each objective",
      "Analysis, validity, reliability and ethics covered",
      "Not quite right? Ask for a change in your own words instead of starting again (two free changes a month)",
    ],
    how: [
      ["Add your objectives", "Carry them over from the Objectives Builder, or type them in."],
      ["Describe the setting", "Population, place and the time and money you have."],
      ["Get the plan", "A methodology you can adapt, with every calculation explained."],
    ],
    next: "research-proposal",
    faq: [
      ["How do I calculate sample size for my study?", "If you know the size of your population, the Krejcie and Morgan (1970) and Yamane (1967) formulas are common choices; Cochran (1977) also works when the population is very large or unknown. You need the population size, a confidence level (usually 95%) and a margin of error (usually 5%). The Methodology Builder calculates them in code and shows the working (Yamane only at 95% confidence, the level its formula assumes), so you can copy it into your proposal and defend it."],
      ["Should I use a qualitative, quantitative or mixed-methods design?", "Let your objectives decide. Objectives that measure how much, how many or how strongly point to quantitative methods; objectives that explore how or why point to qualitative methods. A study with both kinds usually needs a mixed-methods design."],
      ["What is the difference between research design and methodology?", "The research design is the overall plan, such as a cross-sectional survey or a case study. The methodology covers the whole of how you will carry it out: the design, plus your population, sampling, instruments, data collection, analysis and ethics."],
      ["Do I need ethics approval for my study?", "If your study involves people, such as surveys, interviews or records about them, you will almost always need approval from a research ethics committee before you collect data. Your methodology should explain how you will get consent, protect privacy and store the data."],
    ],
  },
  {
    slug: "research-assistant",
    group: "tools",
    kind: "Free tool",
    status: "live",
    app: "/dashboard/ask",
    name: "Research Assistant",
    short: "Ask any research question, or get critical feedback on a draft you have written or are supervising.",
    headline: "Ask anything about your research. Get feedback a supervisor would give.",
    intro:
      "Type a question in plain words, or attach a chapter, proposal or report and ask for honest feedback, whether it is your own work or a draft you are supervising. The assistant asks only what it needs, searches for evidence and shows you how every source was checked.",
    price: "10 free questions a month",
    features: [
      "Critical feedback on a finished chapter, proposal or report: what works, what is weak, and what to fix first",
      "Answers to any research question, from theory and methods to analysis and writing",
      "Attach Word, PDF or Excel files and ask about them; answers point to your document where they draw on it",
      "Every source labelled: checked in a scholarly database, found in a web search, or not confirmed",
      "References in APA 7th, Harvard, Chicago, MLA or IEEE, and conversations saved to come back to",
    ],
    how: [
      ["Ask or attach", "Type your question, or attach your work and ask for feedback. Link a project if you want answers to use your topic and objectives."],
      ["Answer only what matters", "Clear questions get a straight answer. If a detail would change the answer, you get up to three short questions, or you can tell it to go ahead."],
      ["Keep going", "Ask follow-ups, challenge a point, or ask for more evidence. Everything stays in a saved conversation."],
    ],
    note:
      "Feedback here is a fast, honest read to help you improve your own work. For a full written review with a scorecard, a reference check and panel questions, use Review my draft in your dashboard. Always check sources before you cite them.",
    next: "research-proposal",
    faq: [
      ["Can supervisors and lecturers use it on students' work?", "Yes. Attach the draft and ask for critical feedback, or choose Review my draft in the dashboard for a full written report with a scorecard, a reference check and likely panel questions. Get the student's permission first, remove personal details that are not needed, and follow your institution's rules. The judgement and the mark remain yours."],
      ["Does it rewrite the work?", "No. Feedback and reviews say what is weak and how to fix it, and the author makes the changes. Review my draft does not rewrite the proposal."],
      ["What does a full review cost?", "Review my draft uses one proposal credit. You can buy a single credit at the level of the draft, or choose a monthly plan if you review several drafts a month."],
    ],
  },
  {
    slug: "research-proposal",
    group: "services",
    kind: "Full document",
    step: 5,
    status: "live",
    name: "Research Proposal",
    short: "A complete, formatted proposal. References are checked against a scholarly database, and any we cannot confirm are flagged.",
    authorship: "A draft for you to check, revise and make your own, under your institution's rules.",
    headline: "A complete research proposal, built on your own thinking.",
    intro:
      "Everything you have prepared comes together in a full proposal that follows your institution's guidelines, with every reference found and checked during writing, ready to download as a Word document. Use it for a client or funder, as a worked example for teaching, or for your own study.",
    price: "From $31 undergraduate, $89 master's, $112 PhD, or from $115 a month",
    features: [
      "Introduction, literature review, methodology, ethics, timeline, references and data collection tools",
      "Length, structure and citation style set by your institution's guidelines",
      "Every reference confirmed during writing; anything uncertain is flagged for you",
      "A separate audit of sources, quotations and standards before the full document is released",
      "A plain-language clarity note showing where to add your own experience and data",
      "A formatted Word download with cover page, contents and page numbers",
    ],
    how: [
      ["Describe your project", "Topic, institution, a short background, and why you and why now."],
      ["Read a free preview", "See the first pages before you pay anything."],
      ["Unlock and download", "Pay by mobile money or USDT, then download the Word document."],
    ],
  },
  {
    slug: "data-simulation",
    group: "services",
    kind: "Full document",
    status: "live",
    name: "Practice Data Pack",
    short: "Clearly labelled practice data to plan and rehearse your analysis. Not for submission.",
    headline: "Rehearse your analysis before you collect real data.",
    intro:
      "A twelve-part pack of practice responses, distributions, a coding framework and triangulation, built from your approved proposal, with a step-by-step guide to running the same analysis on your real data. Every item is marked PRACTICE DATA: NOT FOR SUBMISSION. Useful for lecturers and trainers preparing teaching cases, researchers running pilots and students planning their analysis.",
    price: "From $45 undergraduate, $140 master's, $165 PhD, or from $155 a month",
    features: [
      "Practice qualitative and quantitative responses mapped to your sampling plan",
      "A coding framework, codebook and worked thematic analysis to rehearse with",
      "A real-data guide: how to run each analysis again on the data you collect, and what to look for",
      "Quality checks and gaps in your instruments, found before fieldwork",
      "A separate audit of labels, totals and consistency before release",
      "Marked PRACTICE DATA: NOT FOR SUBMISSION throughout",
    ],
    how: [
      ["Paste your proposal", "The package is built from your approved design and instruments."],
      ["We build practice data", "Practice responses are generated for each group and instrument in your plan."],
      ["Rehearse, then use real data", "Practise the analysis, sharpen your instruments, then follow the guide with your real data."],
    ],
    note: "Practice data is never a substitute for real fieldwork. It must not be submitted, or presented as data collected from real participants.",
  },
  {
    slug: "dissertation",
    group: "services",
    kind: "Full document",
    status: "live",
    name: "Dissertation Draft Report",
    short: "Your proposal and field data turned into a structured draft for you to finish.",
    authorship: "A draft for you to check, revise and make your own, under your institution's rules.",
    headline: "Your fieldwork, structured into a draft you finish.",
    intro:
      "From your approved proposal and the data you collected to a structured draft of every chapter, with checked sources and plain \"Your input\" notes showing where your own interpretation, field experience and voice must go before you submit.",
    price: "From $158 undergraduate, $552 master's, $716 PhD, or $400 a month",
    features: [
      "Every finding traced to the data you supplied",
      "\"Your input\" notes in every chapter: where your own interpretation, reflection and voice must go",
      "Discussion that compares your findings with the literature, ready for you to develop",
      "References confirmed during writing, and a formatted Word download",
      "A separate audit of sources, quotations and figures before release",
      "No declaration is written for you: you sign it yourself once the work is complete and your own",
    ],
    how: [
      ["Supply your materials", "Approved proposal, field data, and interview notes or transcripts."],
      ["We structure the draft", "Chapter by chapter, in stages, with progress shown as it goes."],
      ["Finish and download", "Add your own input where marked, then download it in Word."],
    ],
  },
];

export const TOOLS = SERVICES.filter((s) => s.group === "tools");
export const FULL_SERVICES = SERVICES.filter((s) => s.group === "services");
export const serviceBySlug = (slug) => SERVICES.find((s) => s.slug === slug);
export const serviceHref = (s) => `/${s.group}/${s.slug}`;

export const JOURNEY = SERVICES.filter((s) => s.step).sort((a, b) => a.step - b.step);

export const PLANS = [
  {
    name: "Free",
    price: "$0",
    per: "",
    who: "For anyone who wants to try it first",
    what: "All four planning tools (three uses and two changes each a month), 10 Research Assistant questions a month, and one free proposal preview.",
  },
  {
    name: "Proposal Architect",
    price: "$115",
    per: "a month",
    who: "For researchers, consultants and supervisors with a few studies at a time",
    what: "Five proposals or draft reviews a month at any level, unlimited tool use and changes, and 300 Research Assistant questions.",
  },
  {
    name: "Data Suite",
    price: "$155",
    per: "a month",
    who: "For lecturers and trainers who teach analysis, and researchers running pilots",
    what: "Five proposals or draft reviews a month at any level, the Practice Data Pack, unlimited tool use and 300 Research Assistant questions.",
    featured: true,
  },
  {
    name: "Consultant Enterprise",
    price: "$400",
    per: "a month",
    who: "For consultants and supervisors handling many studies or drafts",
    what: "Twenty proposals or draft reviews a month at any level, three dissertation draft reports a month, the Practice Data Pack, unlimited tool use and 300 Research Assistant questions.",
  },
];

export const PLAN_GUIDE = "Monthly plans are for people who handle several studies a month, such as researchers, trainers, supervisors and consultants. Working on one study of your own? A single purchase is usually enough.";

export const SINGLE_PRICES = "Single purchases are priced by academic level: a research proposal costs $112 at PhD level, $89 at master's or postgraduate diploma level and $31 at undergraduate level.";
