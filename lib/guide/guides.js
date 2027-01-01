// Step-by-step user guide (the /guide pages).
// Every screenshot was taken on the live site with a test account for a sample
// student, "Grace Namono". Grace is not a real client; her details are examples.
// Images live in public/guide/ and are phone-width (460 px) WebP files.

export const SAMPLE_PERSON = {
  name: "Grace Namono",
  role: "Master of Public Health student",
  place: "School of Public Health, Busitema University",
  topic: "Uptake of insecticide-treated bed nets among pregnant women in Mbale District",
};

export const GUIDES = [
  {
    slug: "getting-started",
    title: "Getting started: create your account and find your way around",
    short: "Getting started",
    summary: "Create a free account, pass the security check, sign in and find the tools. About five minutes.",
    minutes: 5,
    intro:
      "You need an account to save your work, use the four planning tools three times a month for free, and get a free preview of your first proposal. An account is free and asks for no payment details. You need only an email address you can open.",
    steps: [
      {
        title: "Open the sign-up page",
        text: [
          "Go to academic-catalyst.app and tap Start free (on a phone, open the menu at the top right first). You will see the page below.",
          "You can use a phone, a tablet or a computer. Everything works the same way on each.",
        ],
        image: "/guide/start-01-register.webp",
        alt: "The Create your account page with empty boxes for name, position, organisation, email and password.",
      },
      {
        title: "Fill in your details",
        text: [
          "Type your full name and your email address. Position and organisation are optional, but they appear on the cover page of your documents, so it saves time to add them now.",
          "Choose a password of at least 8 characters and type it twice. Use a password you do not use anywhere else, and keep it somewhere safe.",
        ],
        sample: [
          ["Full name", "Grace Namono"],
          ["Position or title", "Master of Public Health student"],
          ["Organisation or department", "School of Public Health, Busitema University"],
          ["Email address", "your own email, for example grace.namono@gmail.com"],
          ["Password", "a new password of your own, at least 8 characters"],
        ],
        image: "/guide/start-02-register-filled.webp",
        alt: "The sign-up form filled in with the sample details for Grace Namono.",
      },
      {
        title: "Accept the terms and pass the security check",
        text: [
          "Tick the box to accept the Terms of Service and the Privacy Policy.",
          "Below it is a small Cloudflare box that says \"Verify you are human\". Tick it. It may show \"Verifying...\" for a few seconds, then a green tick and the word Success!, as in the picture. This check keeps automated programs from creating fake accounts.",
          "Then tap Create account. You go straight to your dashboard.",
        ],
        image: "/guide/start-03-check.webp",
        alt: "The security check showing a green tick and the word Success, above the Create account button.",
        wide: true,
      },
      {
        title: "Sign in next time",
        text: [
          "Next time, go to academic-catalyst.app and tap Sign in. Type the same email address and password, then tap Sign in.",
          "Forgot your password? Tap Forgot password?, type your email address and tap Send reset link. Open the email we send on the same phone or computer, in the same browser, and choose a new password. The link works for one hour.",
        ],
        image: "/guide/start-04-sign-in.webp",
        alt: "The Welcome back sign-in page with the email address filled in.",
      },
      {
        title: "Your dashboard",
        text: [
          "Your dashboard (Home) shows how many credits you have and which plan you are on. A new account has no credits, but it has one free preview of a proposal.",
          "Two buttons at the top take you where most people go first: Buy credits and Write a document. The Menu button at the top right opens everything else: Ask a question, Write a document, My documents, Tools, Buy credits, Give feedback and Help.",
        ],
        image: "/guide/start-05-dashboard.webp",
        alt: "The dashboard greeting Grace, with Buy credits and Write a document buttons and cards showing zero credits and the Free plan.",
      },
      {
        title: "Find the planning tools",
        text: [
          "Open the Menu and tap Tools. The four planning tools are listed in the order most people use them: Topic Validator, SMART Objectives Builder, Literature Review Assistant and Methodology Builder.",
          "Each tool saves its result to a project, and the next tool carries it forward, so start with the Topic Validator if you are not sure where to begin.",
        ],
        image: "/guide/start-06-tools.webp",
        alt: "The Tools page with an Ask a question box and the first tool, Topic Validator, with an Open button.",
      },
    ],
    mistakes: [
      "Typing the email address wrongly. You cannot sign in or reset your password if the address has a mistake in it, so check it before you tap Create account.",
      "Opening the password reset email on a different phone or browser. Open it on the same device and browser where you asked for it.",
      "Leaving the security check unticked. The Create account button will ask you to complete it first.",
    ],
    next: "topic-validator",
  },
  {
    slug: "topic-validator",
    title: "Topic Validator: check whether your topic is ready",
    short: "Topic Validator",
    summary: "Paste a topic and get scores for clarity, originality, relevance and feasibility, the closest studies and three stronger titles. Free.",
    minutes: 5,
    intro:
      "Use the Topic Validator before you write anything else. It tells you, in plain words, whether a topic is ready, what is weak about it and how to fix it. Supervisors and trainers can use it on a student's topic before a meeting. It is free: three checks a month with an account, and one check without an account.",
    steps: [
      {
        title: "Open the Topic Validator",
        text: [
          "Sign in, open the Menu, tap Tools, then tap Open under Topic Validator.",
          "The box at the top shows how many free checks you have left this month.",
        ],
        image: "/guide/topic-01-form.webp",
        alt: "The Topic Validator form with the sample topic, level, institution and setting filled in.",
      },
      {
        title: "Describe your topic",
        text: [
          "Project: leave it on Start a new project the first time. The result is saved to that project, and the next tools pick it up.",
          "Your topic or working title: type it as you have it now. It does not need to be perfect; that is what the check is for.",
          "Level, institution and setting: choose your level, add your university if you like, and describe where you plan to collect data, who you can reach and any limits on time or money. The more you say about the setting, the better the feasibility advice.",
        ],
        sample: [
          ["Project", "Start a new project"],
          ["Your topic or working title", "Uptake of insecticide-treated bed nets among pregnant women in Mbale District"],
          ["Level", "Master's"],
          ["Institution", "Busitema University"],
          [
            "Setting and access",
            "Antenatal clinics at two health centre IVs in Mbale District. I can reach pregnant women attending antenatal care. Data collection over six weeks, with a small budget for two research assistants.",
          ],
        ],
      },
      {
        title: "Tap Check my topic and wait",
        text: [
          "Scroll down and tap Check my topic. The button changes to Searching published studies... while the tool looks for real studies close to yours.",
          "This usually takes one to two minutes. Keep the page open and do not tap the button again.",
        ],
        image: "/guide/topic-02-waiting.webp",
        alt: "The button reading Searching published studies, with a note that it takes one to two minutes.",
      },
      {
        title: "Read your result",
        text: [
          "The result opens with a one-word verdict and a short paragraph naming the single most important change.",
          "Grace's topic was marked Worth refining: it is relevant and can be done in six weeks, but as worded it is too broad and too close to existing work, and it needs to say what \"uptake\" means.",
        ],
        image: "/guide/topic-03-result.webp",
        alt: "The result card marked Worth refining with a paragraph explaining the main change needed.",
      },
      {
        title: "Look at the four scores",
        text: [
          "Each test is scored out of five, with the reasons. Grace scored 3 for clarity, 2 for originality, 4 for relevance and 4 for feasibility.",
          "Read the reasons, not just the numbers. A low originality score names the close studies the tool found, so you know what your study must add. For Grace, those were studies in eastern Uganda, Tororo and Bugiri, with none yet in Mbale District itself.",
        ],
        image: "/guide/topic-04-scores.webp",
        alt: "Score cards showing Clarity 3 out of 5 and Originality 2 out of 5, each with an explanation.",
      },
      {
        title: "Pick a stronger title",
        text: [
          "Under Stronger titles you get three sharper versions of your topic. Tap Use this title for my objectives under the one you like, and it goes straight into the SMART Objectives Builder.",
          "Grace's first suggestion was: Gap between receipt and use of insecticide-treated bed nets among pregnant women attending antenatal care at two health centre IVs in Mbale District, Uganda.",
          "The blue button above the titles, See a free preview of your introduction and objectives on this topic, starts your free proposal preview. You can use it now or later.",
          "Further down you will also find Watch out for (the red flags in your topic) and Closest existing studies, with links to each study.",
        ],
        image: "/guide/topic-05-titles.webp",
        alt: "The free preview button and the first of three stronger titles with a Use this title for my objectives link.",
      },
      {
        title: "Ask for a change, or share your score",
        text: [
          "Not quite right? Under Ask for a change, tap one of the suggestions (for example Use simpler wording) or type your own request, then tap Revise. You get two free changes a month, and your earlier version stays in Your recent results.",
          "Share my score sends only your scores, never your topic. If someone signs up through your link and uses a planning tool, you get an extra free proposal preview.",
        ],
        image: "/guide/topic-06-change.webp",
        alt: "The Share my score panel and the Ask for a change box with suggestion buttons and a Revise button.",
      },
    ],
    mistakes: [
      "Typing only a subject, such as \"Malaria in Uganda\". Say who, where and what you will measure, even roughly.",
      "Leaving Setting and access empty. Without it, the feasibility score is a guess.",
      "Treating the score as a verdict on you. It is a check on the wording of the topic, and most first topics score \"Worth refining\".",
    ],
    next: null,
  },
];

export function getGuide(slug) {
  return GUIDES.find((g) => g.slug === slug) || null;
}
