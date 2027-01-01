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
        image: "/guide/topic-01-form.webp",
        alt: "The Topic Validator form with the sample topic, level, institution and setting filled in.",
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
    next: "smart-objectives",
  },
  {
    slug: "smart-objectives",
    title: "SMART Objectives Builder: turn your topic into objectives you can defend",
    short: "SMART Objectives Builder",
    summary: "Get a general objective, three to five specific objectives, research questions, hypotheses and a method for each. Free.",
    minutes: 5,
    intro:
      "Objectives are the backbone of a proposal: every question, method and result should trace back to them. This tool writes a general objective and specific objectives for your topic, checks each one against the SMART test (specific, measurable, achievable, relevant, time-bound) and shows you what it fixed. It is free three times a month.",
    steps: [
      {
        title: "Open the tool and choose your project",
        text: [
          "Open the Menu, tap Tools, then Open under SMART Objectives Builder. If you tapped Use this title for my objectives in the Topic Validator, you arrive here with your title already filled in.",
          "Under Project, choose the project the Topic Validator saved. Your title, level and institution fill in by themselves. Check them, and change the title if you picked a different one.",
        ],
        image: "/guide/smart-01-form.webp",
        alt: "The SMART Objectives Builder with Grace's project chosen and her new title, level, institution and Quantitative approach filled in.",
      },
      {
        title: "Add the approach, the time you have and any special requests",
        text: [
          "Approach: choose Quantitative if you will count or measure, Qualitative if you will explore views and experiences, Mixed methods for both, or No preference if you are not sure yet.",
          "Time for the study: how long you have, so the objectives stay achievable.",
          "Anything else: this is where to put what your supervisor, client or funder has asked for. The tool builds it into the objectives.",
        ],
        sample: [
          ["Project", "Gap between receipt and use of insecticide-treated bed nets... (saved by the Topic Validator)"],
          ["Your topic or working title", "Gap between receipt and use of insecticide-treated bed nets among pregnant women attending antenatal care at two health centre IVs in Mbale District, Uganda"],
          ["Level", "Master's"],
          ["Institution", "Busitema University"],
          ["Approach", "Quantitative"],
          ["Time for the study", "six months, with six weeks of data collection"],
          ["Anything else", "My supervisor wants one objective on partner involvement in deciding who sleeps under the net."],
        ],
        image: "/guide/smart-02-form-bottom.webp",
        alt: "The bottom of the form with the time, the supervisor's request and the Build my objectives button.",
      },
      {
        title: "Tap Build my objectives",
        text: [
          "The result takes about a minute. If you leave the page, the result is still saved: come back and tap it under Your recent results.",
          "At the top is the general objective, with a note on what the study covers and its limits. Grace's general objective was: To determine the extent of, and factors associated with, the gap between receipt and use of insecticide-treated bed nets among pregnant women attending antenatal care at two health centre IVs in Mbale District, Uganda, over a six-week data collection period.",
        ],
        image: "/guide/smart-03-general.webp",
        alt: "The Your objectives card showing the general objective and a Copy all button.",
      },
      {
        title: "Read each specific objective and its SMART check",
        text: [
          "Each specific objective has five letters, S M A R T. Blue means the first draft already passed that test; amber means it was fixed in the rewrite. The note in amber explains what was wrong and what changed.",
          "Grace got four specific objectives. The third one is about partner involvement, exactly as her supervisor asked.",
        ],
        image: "/guide/smart-04-objective.webp",
        alt: "Objective 1 with the letters S and T marked amber and a note explaining the fix.",
      },
      {
        title: "Use the question, hypothesis and method under each objective",
        text: [
          "Under every objective you get a matching research question, a hypothesis where one is needed, and the method and analysis to use. This is the \"golden thread\" examiners look for: objective, question and method lined up.",
          "Tap Copy all at the top to copy everything into your own document.",
        ],
        image: "/guide/smart-05-question-method.webp",
        alt: "The research question, hypothesis and method listed under objective 1.",
      },
      {
        title: "Go to the next step, or ask for a change",
        text: [
          "At the bottom, Map the literature opens the Literature Review Assistant and Plan the methodology opens the Methodology Builder. Both carry your objectives with them.",
          "Want three objectives instead of four, or simpler wording? Use Ask for a change (two free changes a month). The newest version is the one that goes into your proposal.",
        ],
        image: "/guide/smart-06-next.webp",
        alt: "Buttons for Map the literature and Plan the methodology, and the Ask for a change box.",
      },
    ],
    mistakes: [
      "Choosing Start a new project here instead of the project from the Topic Validator. Your steps will not join up in the proposal.",
      "Leaving out your supervisor's requests. Put them in Anything else before you build, not after.",
      "Copying the objectives without reading the amber notes. They tell you what you will need to define in your methods.",
    ],
    next: "literature-review",
  },
  {
    slug: "literature-review",
    title: "Literature Review Assistant: find real studies and see what the evidence says",
    short: "Literature Review Assistant",
    summary: "Search a scholarly database, pick the studies that matter and get a summary of the evidence with a synthesis matrix. Searching is free.",
    minutes: 6,
    intro:
      "This tool searches OpenAlex, a large database of published research, so every study it shows is real and has a link. You choose the studies that matter, and it summarises what they say, how they compare and what gap your study could fill. Searching is free and unlimited; summaries are free three times a month, with the full summary included in a monthly plan or in your proposal.",
    steps: [
      {
        title: "Type a few key words and search",
        text: [
          "Open Literature Review Assistant from Tools, or tap Map the literature after building your objectives. Check that your project is selected.",
          "Type three to six key words, not a whole sentence. Choose how far back to search (2017 is the default) and tick Free to read only if you can only open free articles. Then tap Search.",
        ],
        sample: [
          ["Project", "Gap between receipt and use of insecticide-treated bed nets..."],
          ["Research question or key words", "insecticide-treated net use pregnant women Uganda"],
          ["Published from", "2017"],
        ],
        image: "/guide/lit-01-search.webp",
        alt: "The Literature Review Assistant search form with Grace's key words.",
      },
      {
        title: "Look through the results",
        text: [
          "You see the 25 most relevant studies. Grace's search found 2,459 works. Each card shows the title, authors, year, journal and how often it has been cited.",
          "Tap Abstract to read a short summary of a study, or Open to go to the article itself.",
        ],
        image: "/guide/lit-02-results.webp",
        alt: "Search results showing studies from Northern Uganda and Tororo District, each with Free to read, Open and Abstract.",
      },
      {
        title: "Tick the studies that matter",
        text: [
          "Tick the box beside each study you want in your summary. Choose the ones closest to your topic, setting and population, plus one or two larger reviews.",
          "A bar at the bottom counts your choices. Grace picked 6 studies. When you are ready, tap Summarise the evidence. It takes about a minute, and the button reads Reading the studies... while it works.",
        ],
        image: "/guide/lit-03-selected.webp",
        alt: "A ticked study card and the bar at the bottom reading 6 of 15 studies selected with a Summarise the evidence button.",
      },
      {
        title: "Read what the evidence says",
        text: [
          "The summary opens under What the evidence says, with an overview paragraph first. On the free plan you see a preview: the opening of each theme, with the rest hidden.",
          "To see everything, tap Unlock the full literature review (any monthly plan) or Get the full proposal, which includes the full literature review.",
        ],
        image: "/guide/lit-04-preview.webp",
        alt: "The What the evidence says heading with a box explaining the free preview and two unlock buttons.",
      },
      {
        title: "Use the themes, the matrix and the gaps",
        text: [
          "The studies are grouped into themes. Grace's were the gap between owning and using a net; knowledge, perceived threat and self-efficacy; distribution channels and practical barriers; and household factors in large surveys.",
          "The synthesis matrix compares every study side by side: its aim, method, sample and findings. On a phone, swipe the table sideways. Below it, Gaps your study could fill and the References list in your chosen style.",
        ],
        image: "/guide/lit-06-matrix.webp",
        alt: "The synthesis matrix table comparing studies by aim and method.",
      },
    ],
    mistakes: [
      "Typing a full sentence into the search box. Three to six key words work best.",
      "Ticking every study. A summary of the 5 to 10 closest studies is far more useful than one of 25 loosely related ones.",
      "Citing a study from the list without reading it. A study we found is a lead; read it before you cite it.",
    ],
    next: "methodology",
  },
  {
    slug: "methodology",
    title: "Methodology Builder: plan your design and calculate your sample size",
    short: "Methodology Builder",
    summary: "Get a research design, a sample size worked out three ways, instruments and an analysis plan for each objective. Free preview.",
    minutes: 5,
    intro:
      "The Methodology Builder plans how you will carry out the study: philosophy, design, study area, population, sampling, instruments, analysis, validity and ethics. It calculates your sample size exactly, with the working shown, so you can explain every number to a panel. It is free three times a month; the sample size is always shown in full, and the rest is a preview until you unlock it.",
    steps: [
      {
        title: "Open the tool with your project",
        text: [
          "Tap Plan the methodology after building your objectives, or open Methodology Builder from Tools and choose your project.",
          "Your topic, level, institution and objectives fill in from the project. Leave the objectives as they are unless you have changed them.",
        ],
        image: "/guide/meth-01-form.webp",
        alt: "The Methodology Builder with the title, institution, objectives and Quantitative approach filled in, and a population of 900.",
      },
      {
        title: "Describe your population",
        text: [
          "Population size (N): the number of people who could take part, if you know it. Clinic registers, school rolls and membership lists are good sources.",
          "Who is in the population: describe them in one sentence. Leave Confidence level at 95% and Margin of error at 5% unless your supervisor says otherwise.",
        ],
        sample: [
          ["Approach", "Quantitative"],
          ["Population size (N)", "900"],
          ["Who is in the population?", "Pregnant women attending antenatal care at the two health centre IVs during the six weeks of data collection (about 900 expected, from clinic registers)."],
          ["Confidence level", "95% (usual)"],
          ["Margin of error", "5% (usual)"],
        ],
        image: "/guide/meth-02-form-bottom.webp",
        alt: "The confidence level, margin of error and Anything else boxes, and the Plan my methodology button.",
      },
      {
        title: "Tap Plan my methodology and read the sample size",
        text: [
          "The plan takes one to two minutes. The sample size comes first: for a population of 900 at 95% confidence and a 5% margin of error, Grace needs 270 women.",
          "Above it, a box explains that the rest of the plan is a preview. Unlock it with a monthly plan, or get the full proposal, which includes the whole methodology.",
        ],
        image: "/guide/meth-03-preview.webp",
        alt: "The free preview notice and a Sample size card showing 270 recommended.",
      },
      {
        title: "Check the working",
        text: [
          "The sample size is worked out with three formulas, with every step shown: Cochran, Yamane (277 for Grace) and Krejcie and Morgan (270). You can copy the working into your proposal and explain it to your panel.",
          "Below that come the research philosophy, the design and the rest of the plan. Locked parts show a padlock and the words Full justification in your proposal.",
        ],
        image: "/guide/meth-04-formulas.webp",
        alt: "Sample size working for Yamane and Krejcie and Morgan, followed by the research philosophy and design.",
      },
    ],
    mistakes: [
      "Guessing the population size. Use a real figure from registers or records, and say where it came from.",
      "Forgetting to plan for people who refuse or drop out. Add 10% or so to the sample, and explain why in your methods.",
      "Changing the confidence level or margin of error without a reason. Keep 95% and 5% unless your guidelines ask for something else.",
    ],
    next: "ask-a-question",
  },
  {
    slug: "ask-a-question",
    title: "Ask a question: get answers and feedback from the research assistant",
    short: "Ask a question",
    summary: "Ask any research question in plain words, or attach a draft for supervisor-style feedback. 10 free questions a month.",
    minutes: 4,
    intro:
      "The research assistant answers questions about theory, methods, analysis and writing, in any field. It searches for evidence and labels every source by how it was checked. You can also attach a Word, PDF or Excel file, your own or one you are supervising (with the author's permission), and ask for honest feedback. It explains, critiques and outlines; it does not write whole chapters.",
    steps: [
      {
        title: "Open Ask a question",
        text: [
          "Open the Menu and tap Ask a question. The box at the top shows how many questions you have left this month (10 on the free plan).",
          "Choose your citation style, link your project if the question is about it, and set your level. Linking the project lets the assistant use your topic, objectives and plan.",
        ],
        image: "/guide/ask-01-page.webp",
        alt: "The Ask a question page with citation style, project and level settings and a question box at the bottom.",
      },
      {
        title: "Type your question and tap Ask",
        text: [
          "Write the question the way you would ask a supervisor. If a detail would change the answer, the assistant may ask you up to three short questions first.",
          "To get feedback on a document, tap Attach, choose the file, and ask, for example: What should I fix first in this chapter?",
        ],
        sample: [
          ["Citation style", "APA 7th"],
          ["Project", "Gap between receipt and use of insecticide-treated bed nets..."],
          ["Your level", "Master's"],
          ["Your question", "Which theory or model would best explain why pregnant women who own a bed net do not sleep under it, and how would I measure its main parts in a questionnaire?"],
        ],
        image: "/guide/ask-02-question.webp",
        alt: "Grace's question typed in the box, with suggested questions above it.",
      },
      {
        title: "Read the answer and keep going",
        text: [
          "The answer starts with what it assumed, then gives a recommendation with the reasons. Grace was advised to use the Health Belief Model with self-efficacy added, with a table mapping each part of the model to a sample questionnaire item, and a note on a nearby study from Tororo District that used the same approach.",
          "Use the box at the bottom to ask a follow-up, challenge a point or ask for more evidence. Every conversation is saved under Saved conversations.",
        ],
        image: "/guide/ask-03-answer.webp",
        alt: "The assistant's answer starting with its assumptions and a recommendation of the Health Belief Model.",
      },
    ],
    mistakes: [
      "Asking it to write a whole chapter. It gives feedback, explanations, outlines and short examples; for a full document use Write a document.",
      "Uploading someone else's draft without their permission, or with personal details left in.",
      "Citing a source marked \"not confirmed\". Check it yourself first.",
    ],
    next: "research-proposal",
  },
  {
    slug: "research-proposal",
    title: "Research Proposal: from your planning to a full proposal in Word",
    short: "Research Proposal",
    summary: "Turn your project into a complete, audited proposal. See a free preview first, then unlock it and download the Word document.",
    minutes: 10,
    intro:
      "The Research Proposal brings together everything you prepared in the tools: your topic, objectives, the studies you chose and your methodology plan. Every new account gets one free preview. You pay only if you want the full document. Before the full proposal is released, a separate auditor checks every source, quotation and standard, and fixes what it finds. The proposal is a draft for you to check, revise and make your own, under your institution's rules.",
    steps: [
      {
        title: "Open Write a document and choose your project",
        text: [
          "Tap Write a document on your dashboard. Under Project, choose the project you built with the tools. A note confirms that the proposal will be built on your objectives, the studies you selected and your methodology plan.",
          "Leave Research Proposal selected. If you already have a draft of your own, choose Review or complete my draft instead, so your own text is kept.",
        ],
        image: "/guide/prop-01-write.webp",
        alt: "The Write a document page with the Research Proposal card selected and cards for the other documents.",
      },
      {
        title: "Choose your level and check the topic",
        text: [
          "The level sets the length and depth: up to 4,000 words for undergraduate, 8,000 for a postgraduate diploma or master's, and 12,000 for a PhD. The price for each level is shown on its card.",
          "Check the research topic and target institution. They fill in from your project.",
        ],
        image: "/guide/prop-02-level.webp",
        alt: "The academic level cards with Postgraduate diploma or master's selected, and the research topic and institution boxes.",
      },
      {
        title: "Add your institution's guidelines",
        text: [
          "Upload your university's proposal guidelines (Word, PDF or text) with Upload guidelines, or type the main rules in the box. They take priority over our defaults: the chapters and their order, the length, the font and spacing, and the citation style.",
          "If we already hold approved guidelines for your institution, a tick box offers to use them, so you do not need to upload anything.",
        ],
        sample: [
          ["Level", "Postgraduate diploma or master's"],
          ["Research topic", "Gap between receipt and use of insecticide-treated bed nets among pregnant women attending antenatal care at two health centre IVs in Mbale District, Uganda"],
          ["Target institution", "Busitema University"],
          ["Institution guidelines", "Master of Public Health proposal: three chapters (introduction, literature review, methodology), about 20 to 25 pages, Times New Roman 12, 1.5 line spacing, APA 7th edition referencing, with a work plan and a budget as appendices."],
        ],
        image: "/guide/prop-03-guidelines.webp",
        alt: "The Institution guidelines box with Grace's guidelines typed in, and the Project background box.",
      },
      {
        title: "Tell us about the project: background, why me, why them, why now",
        text: [
          "Project background: who you are, what the study is about and where you need clarity.",
          "Examiners ask three questions of every proposal: why you, why this setting and why now. Answer them in your own words and the proposal is built on your answers instead of guesses.",
        ],
        sample: [
          ["Project background", "I am a Master of Public Health student. My study looks at why pregnant women who receive a bed net at antenatal care do not sleep under it. I have used the Topic Validator, SMART Objectives Builder and Methodology Builder on this project. I need clarity on how to frame partner involvement and which theory to use; I am leaning towards the Health Belief Model."],
          ["Why me", "I am a midwife with five years of antenatal care experience in Mbale District, and the two health centres have agreed to host the study."],
          ["Why them", "Mbale District has high malaria transmission, and many women receive nets at antenatal care, yet clinic staff report that some women still come back with malaria in pregnancy."],
          ["Why now", "A national net distribution campaign has just ended, so most households now own nets, which makes the gap between owning and using a net the main remaining problem."],
        ],
        image: "/guide/prop-04-why.webp",
        alt: "The Project background, Why me, Why them and Why now boxes filled in with Grace's answers.",
      },
      {
        title: "Tap Generate free preview and wait",
        text: [
          "On your first proposal the button reads Generate free preview. The document is written in stages, and a progress box shows each one: researching and verifying sources, then writing each part.",
          "Grace's preview took about ten minutes. You can leave the page; the work carries on, and the document appears under Your documents when it is ready.",
        ],
        image: "/guide/prop-05-progress.webp",
        alt: "The Writing your document progress box at Step 1 of 6, Researching and verifying sources.",
      },
      {
        title: "Read the preview, then unlock",
        text: [
          "The preview shows the opening of the proposal, and a list of everything else in the full document. Grace's full proposal came to about 11,291 words, including references and appendices.",
          "To get the whole proposal, tap Unlock the full proposal. If you have a credit, it is used. If not, the payment window opens: see Buying credits and paying. Questions first? The WhatsApp link under the button reaches us directly.",
        ],
        image: "/guide/prop-06-preview.webp",
        alt: "The Research Proposal preview box with the word count and an Unlock the full proposal button.",
      },
      {
        title: "Wait for the final audit",
        text: [
          "After you unlock, a separate auditor checks every source, quotation and standard in the proposal and corrects what it finds. The button shows each stage, such as Final audit: checking every source.",
          "This adds time, usually 10 to 20 minutes. If something cannot be fixed, the document is held for a person to check, and you are not charged until it passes.",
        ],
        image: "/guide/prop-07-audit.webp",
        alt: "The unlock button reading Final audit: checking every source.",
      },
      {
        title: "Open and download your proposal",
        text: [
          "When the audit is finished, the full proposal opens and appears under Your documents. Download it as a formatted Word document with a cover page, contents and page numbers.",
          "Read the clarity note carefully. It lists what you must check, personalise and rewrite before you submit, and any reference that could not be confirmed.",
        ],
        image: "/guide/prop-08-ready.webp",
        alt: "The finished proposal with a Download Word button.",
      },
    ],
    mistakes: [
      "Skipping the tools and starting here. The proposal is much stronger when it is built on a checked topic, SMART objectives, chosen studies and a methodology plan.",
      "Leaving out the guidelines. Without them the proposal follows our default structure, which may not match your university's.",
      "Submitting the draft as it is. It is a starting draft: check every source, add your own experience and rewrite it in your own words.",
    ],
    next: "paying",
  },
  {
    slug: "paying",
    title: "Buying credits: pay by mobile money, card or USDT",
    short: "Buying credits and paying",
    summary: "Choose a single document or a monthly plan, then pay by MTN or Airtel Mobile Money, card through Selar, or USDT.",
    minutes: 4,
    intro:
      "A credit pays for one full document at your level. You can buy a single credit (pay once) or a monthly plan with an allowance. Prices are in US dollars; mobile money is paid in Uganda shillings. Every payment is checked by a person before the credit appears, so allow some time, especially outside working hours.",
    steps: [
      {
        title: "Open Buy credits and choose your level",
        text: [
          "Tap Buy credits on your dashboard or on the Write a document page. Choose Pay once for a single document, or Monthly plans if you will need several documents a month.",
          "Choose your level (undergraduate, postgraduate diploma or master's, or PhD), then how you will pay: Card, MTN or Airtel Mobile Money, or Crypto (USDT).",
          "While the launch offer lasts, your first single purchase is half price when you pay by mobile money or USDT.",
        ],
        image: "/guide/pay-01-options.webp",
        alt: "The Add credits or upgrade your plan window with the launch offer, Pay once and Monthly plans, levels and payment methods.",
      },
      {
        title: "Pick the document you want",
        text: [
          "Each document shows its price for your level. At master's level with the launch offer, a Research Proposal was $44.5 instead of $89.",
          "Tap the Pay button under the document you want.",
        ],
        image: "/guide/pay-02-products.webp",
        alt: "Price cards for Research Proposal, Practice Data Pack and Dissertation Draft Report, each with a Pay button.",
      },
      {
        title: "Paying by mobile money",
        text: [
          "Choose MTN Mobile Money or Airtel Money. The next screen shows the number to send to, the exact amount in Uganda shillings and a reference.",
          "Send exactly that amount from your phone. If your phone asks for a reason or note, type the reference.",
          "Copy the transaction ID from the confirmation message you receive, paste it into the box and tap I have paid, submit transaction ID. You will see \"Thank you. We are confirming your payment.\" You can close the window; your credit appears on your dashboard as soon as the payment is approved.",
        ],
        image: "/guide/pay-03-momo.webp",
        alt: "The Pay with mobile money window asking which network you will pay from: MTN Mobile Money or Airtel Money.",
      },
      {
        title: "Paying by card or USDT",
        text: [
          "Card (Visa or Mastercard): you pay in US dollars on our Selar page, at the standard price, then enter your Selar order number. We confirm it and add your credit.",
          "USDT: send the exact amount on the TRON (TRC20) network to the address shown. The site finds your transfer, and we confirm it. New to USDT? Our step-by-step page, How to pay with USDT, explains buying it with mobile money.",
        ],
      },
    ],
    mistakes: [
      "Sending a different amount from the one shown. Send the exact amount, or the payment cannot be matched.",
      "Closing the window before submitting the transaction ID. Without it we cannot find your payment.",
      "Buying a credit for a lower level than your document. A credit covers its own level and lower ones, not higher ones.",
    ],
    next: "review-draft",
  },
  {
    slug: "review-draft",
    title: "Review or complete my draft: supervisor-style feedback on a proposal",
    short: "Review or complete my draft",
    summary: "Upload a draft proposal, your own or one you supervise, and get a full written review, or have the missing parts written around your text.",
    minutes: 5,
    intro:
      "This service reads a draft proposal the way a demanding supervisor would. Choose Review my draft for a written report (verdict, scorecard, section-by-section feedback, reference check, literature to add and a prioritised action plan), or Complete my draft to keep your own text and have missing or thin sections written to match it, each clearly marked. It uses one proposal credit at the level of the draft.",
    steps: [
      {
        title: "Choose Review or complete my draft",
        text: [
          "Open Write a document and tap the Review or complete my draft card. Choose the level of the draft and check the topic and institution.",
        ],
        image: "/guide/review-01-card.webp",
        alt: "The Review or complete my draft card selected on the Write a document page.",
      },
      {
        title: "Upload the draft and choose what you want",
        text: [
          "Tap Upload your draft and choose the Word or PDF file, or paste the text. It works best with a draft of at least two pages.",
          "Then choose Review my draft (a report; the proposal is not rewritten) or Complete my draft (your text is kept and the gaps are filled and marked).",
          "Tick the box to confirm that this is your own work, or that you have the author's permission and have told them it will be processed by an AI service. Remove names and personal details that are not needed.",
        ],
        image: "/guide/review-02-options.webp",
        alt: "The two options, Review my draft and Complete my draft, and the author's permission tick box.",
      },
      {
        title: "Generate, and pay if you have no credit",
        text: [
          "Add your institution's guidelines and a short background, as for a new proposal, then tap the Generate button at the bottom.",
          "If you have no proposal credit at that level, the payment window opens. Follow Buying credits and paying, then come back and tap Generate again. The review takes 20 to 40 minutes and appears under Your documents.",
        ],
        image: "/guide/review-03-pay.webp",
        alt: "The payment window that opens when there is no credit for the level.",
      },
    ],
    mistakes: [
      "Uploading a student's or colleague's draft without their permission.",
      "Choosing Complete my draft when you only wanted feedback. Review my draft does not rewrite anything.",
      "Choosing a lower level than the draft. A master's draft needs a master's credit or higher.",
    ],
    next: "practice-data-pack",
  },
  {
    slug: "practice-data-pack",
    title: "Practice Data Pack: rehearse your analysis before fieldwork",
    short: "Practice Data Pack",
    summary: "A 12-part pack of clearly labelled practice data built from your proposal, with a guide to running the same analysis on your real data.",
    minutes: 4,
    intro:
      "The Practice Data Pack lets you, or your students, rehearse the analysis before real data exist. It is built from an approved proposal and contains practice responses, distributions, a coding framework and a step-by-step guide to running the same analysis on real data. Every item is marked PRACTICE DATA: NOT FOR SUBMISSION. It must never be submitted or presented as data from real participants.",
    steps: [
      {
        title: "Choose Practice Data Pack and add your proposal",
        text: [
          "Open Write a document and tap Practice Data Pack. Choose your level, then upload or paste your approved research proposal: the pack follows its design, sampling plan and instruments.",
          "If you wrote your proposal with us, choose the same project so everything carries over.",
        ],
        image: "/guide/data-01-form.webp",
        alt: "The Practice Data Pack card selected with the box for the approved research proposal.",
      },
      {
        title: "Generate and pay",
        text: [
          "Tap the Generate button. If you have no data pack credit, the payment window opens: follow Buying credits and paying. At master's level the price was $140, or $70 with the launch offer.",
          "The pack is checked by a separate auditor for labels, totals and consistency before it is released, then appears under Your documents.",
        ],
        image: "/guide/data-02-pay.webp",
        alt: "The payment window listing the Practice Data Pack price.",
      },
      {
        title: "What you get",
        text: [
          "Practice qualitative and quantitative responses mapped to your sampling plan; a coding framework, codebook and worked thematic analysis; a real-data guide showing how to run each analysis again on the data you collect; and the gaps and weak points in your instruments, found before fieldwork.",
        ],
      },
    ],
    mistakes: [
      "Using the practice data in a thesis, report or presentation. It is for rehearsal only.",
      "Building the pack from an early draft. Use the proposal your supervisor or client has approved.",
    ],
    next: "dissertation",
  },
  {
    slug: "dissertation",
    title: "Dissertation Draft Report: from your proposal and data to a structured draft",
    short: "Dissertation Draft Report",
    summary: "Upload your approved proposal and the data you collected, and get a structured 5 to 6 chapter draft with notes on where your own input must go.",
    minutes: 5,
    intro:
      "After fieldwork, the Dissertation Draft Report turns your approved proposal and the data you collected into a structured draft of every chapter. Every finding is traced to your data, and \"Your input\" notes show where your own interpretation, field experience and voice must go. No declaration is written for you: you sign it yourself once the work is complete and your own.",
    steps: [
      {
        title: "Choose Dissertation Draft Report and add your materials",
        text: [
          "Open Write a document and tap Dissertation Draft Report. Choose your level.",
          "Upload your approved research proposal, then your field notes and data sets (Excel, CSV, Word or PDF; several files are fine). If you did interviews or focus groups, add the transcripts too, so the findings can quote participants.",
        ],
        image: "/guide/diss-01-form.webp",
        alt: "The Dissertation Draft Report card with boxes for the proposal, the field data and the transcripts.",
      },
      {
        title: "Generate and pay",
        text: [
          "Tap the Generate button. If you have no dissertation credit, the payment window opens: follow Buying credits and paying.",
          "The draft is written chapter by chapter, with progress shown, then audited for sources, quotations and figures before it is released. Download it as a Word document from Your documents.",
        ],
        image: "/guide/diss-02-pay.webp",
        alt: "The payment window listing the Dissertation Draft Report price.",
      },
      {
        title: "Finish it yourself",
        text: [
          "Work through every \"Your input\" note: add your interpretation, reflections and field experience, check each source and rewrite in your own words. Then follow your institution's rules on declaring how AI tools were used.",
        ],
      },
    ],
    mistakes: [
      "Uploading practice data instead of the data you collected. The draft must be built on real data.",
      "Leaving the \"Your input\" notes unfinished. They mark the parts only you can write.",
    ],
    next: null,
  },
];

export function getGuide(slug) {
  return GUIDES.find((g) => g.slug === slug) || null;
}
