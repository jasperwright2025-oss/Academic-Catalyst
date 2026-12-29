import { levelInstructions, normaliseLevel, KIND_FOR_ACTION, WORD_ALLOWANCE } from "@/lib/payments/levels";
// Splits each document into stages that each fit inside one short server request.
// Stage 1 (proposals and dissertations) researches and verifies sources; the later stages write
// the document part by part from those verified notes.
import { MASTER_VOICE_PROFILE } from "@/lib/prompts/voiceProfile";
import { buildResearchSystemPrompt, buildResearchUserPrompt } from "@/lib/prompts/researchPlaybook";
import { buildDataSystemPrompt, buildDataUserPrompt } from "@/lib/prompts/dataPlaybook";
import { buildDissertationSystemPrompt, buildDissertationUserPrompt } from "@/lib/prompts/dissertationPlaybook";
import { buildCompleteDraftUserPrompt, buildReviewDraftSystemPrompt, buildReviewDraftUserPrompt } from "@/lib/prompts/draftPlaybook";

function budget(name, fallback, min = 0, max = 30) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value >= min && value <= max ? Math.floor(value) : fallback;
}

const PROPOSAL_STAGES = () => [
  {
    key: "research",
    kind: "research",
    label: "Researching and verifying sources",
    searchLimit: budget("PROPOSAL_SEARCH_LIMIT", 12, 3),
    maxTokens: 32000,
    task: `Carry out PHASE 1 (web research and guideline extraction) and PHASE 2 (internal structuring) only, including the trial run of the QUALITY GATE. Verify the number of sources set for the academic level across strands A to E: undergraduate 20 to 30; postgraduate diploma or master's at least 25 in this stage; PhD at least 30 in this stage. For master's and PhD work, further research stages add the rest.`,
  },
  {
    key: "introduction",
    kind: "write",
    label: "Writing the cover page, abstract and introduction",
    maxTokens: 28000,
    task: `Write the Cover Page, the Table of Contents (list every section of the WHOLE proposal, including the sections that later stages will write: Literature Review & Theoretical Framework, Research Methodology & Design, Ethical Considerations & Risk Mitigation, Project Timeline & Feasibility, References and Appendices A to C), the Title & Abstract, and the complete Introduction & Background section, including the clearly headed "Why Me, Why Now, Why Them" passage.`,
  },
  {
    key: "literature",
    kind: "write",
    label: "Writing the literature review",
    maxTokens: 28000,
    searchLimit: budget("PROPOSAL_WRITING_SEARCH_LIMIT", 0, 0, 5),
    task: `Write the complete Literature Review & Theoretical Framework section, organised into at least five thematic strands that follow strands A to E in the research notes, ending with the literature gap and the theoretical framing of the study.`,
  },
  {
    key: "methodology",
    kind: "write",
    label: "Writing the methodology, ethics and timeline",
    maxTokens: 28000,
    task: `Write the complete Research Methodology & Design section, the Ethical Considerations & Risk Mitigation section and the Project Timeline & Feasibility section (with the timeline as a Markdown table).`,
  },
  {
    key: "closing",
    kind: "write",
    label: "Compiling references and appendices",
    maxTokens: 28000,
    clarity: true,
    verification: true,
    task: `Write the References section (every source cited anywhere in the document so far, and only those, in the required citation style), and Appendices A to C in full and ready for field use.`,
  },
];

const DISSERTATION_STAGES = () => [
  {
    key: "research",
    kind: "research",
    label: "Reading your data and verifying sources",
    searchLimit: budget("DISSERTATION_SEARCH_LIMIT", 12, 3),
    maxTokens: 32000,
    task: `Carry out PHASE 1 (data ingestion, audit and guideline alignment) and PHASE 2 (internal structuring and analytical reasoning) only. Use web_search to confirm the institution's guidelines and to verify the literature the dissertation will cite. In the notes, also record the key quantitative indicators and qualitative themes extracted from the supplied data, mapped to each objective, with exact figures and participant tags.`,
  },
  {
    key: "preliminaries",
    kind: "write",
    label: "Writing the preliminary pages and Chapter 1",
    maxTokens: 28000,
    task: `Write the Preliminary Pages (Cover Page with the draft status line, the "Before you submit" page, the structured Abstract, the Table of Contents listing every chapter and section of the WHOLE dissertation, the List of Tables, the List of Figures and the List of Acronyms) and Chapter 1: Introduction in full.`,
  },
  {
    key: "chapter2",
    kind: "write",
    label: "Writing Chapter 2: Literature Review",
    maxTokens: 28000,
    task: `Write Chapter 2: Literature Review in full.`,
  },
  {
    key: "chapter3",
    kind: "write",
    label: "Writing Chapter 3: Methodology",
    maxTokens: 28000,
    task: `Write Chapter 3: Research Methodology in full.`,
  },
  {
    key: "chapter4",
    kind: "write",
    label: "Writing Chapter 4: Findings",
    maxTokens: 28000,
    task: `Write Chapter 4: Data Presentation, Analysis & Findings in full, using only the supplied data.`,
  },
  {
    key: "chapter5_6",
    kind: "write",
    label: "Writing Chapters 5 and 6",
    maxTokens: 28000,
    task: `Write Chapter 5: Discussion, Synthesis & Implications and Chapter 6: Summary, Conclusions & Recommendations in full.`,
  },
  {
    key: "closing",
    kind: "write",
    label: "Compiling references and appendices",
    maxTokens: 28000,
    clarity: true,
    verification: true,
    task: `Write the References section (every source cited anywhere in the dissertation so far, and only those, in the required citation style), and Appendices A to D in full.`,
  },
];

const DATA_STAGES = () => [
  {
    key: "parts1_4",
    kind: "write",
    label: "Mapping the proposal (Parts 1 to 4)",
    maxTokens: 28000,
    task: `Write PART 1 to PART 4 of the 12-part package in full. PART 1 opens with the mandatory disclaimer.`,
  },
  {
    key: "parts5_6",
    kind: "write",
    label: "Building practice responses (Parts 5 and 6)",
    maxTokens: 28000,
    task: `Write PART 5 and PART 6 of the 12-part package in full.`,
  },
  {
    key: "parts7_9",
    kind: "write",
    label: "Coding and triangulation (Parts 7 to 9)",
    maxTokens: 28000,
    task: `Write PART 7, PART 8 and PART 9 of the 12-part package in full.`,
  },
  {
    key: "parts10_12",
    kind: "write",
    label: "Quality checks and evidence index (Parts 10 to 12)",
    maxTokens: 28000,
    task: `Write PART 10, PART 11 and PART 12 of the 12-part package in full. PART 12 ends with the mandatory disclaimer.`,
  },
];

// Reviewing a student's own draft (added 19 Nov 2026): one research stage, two writing stages.
const REVIEW_STAGES = () => [
  {
    key: "research",
    kind: "research",
    label: "Reading your draft and checking its sources",
    searchLimit: budget("REVIEW_SEARCH_LIMIT", 10, 3),
    maxTokens: 28000,
    task: `Read the student's draft closely. Use web_search to find the target institution's proposal guidelines, to verify a sample of up to 25 of the draft's references (the ones the argument leans on most), and to find 8 to 15 verified sources the draft should engage with. In the notes, record: the guidelines found; an outline of the draft section by section with its main strengths and problems; the golden-thread check; the reference check results; the verified sources to recommend; and the scores you intend to give.`,
  },
  {
    key: "review_main",
    kind: "write",
    label: "Writing the verdict and section-by-section feedback",
    maxTokens: 28000,
    task: `Write parts 1 to 5 of the review: the title, the overall verdict, the scorecard, what is already strong, and the section-by-section feedback.`,
  },
  {
    key: "review_closing",
    kind: "write",
    label: "Writing the reference check and action plan",
    maxTokens: 24000,
    task: `Write parts 6 to 9 of the review: likely supervisor and panel questions, the reference check table, the literature to add, and the prioritised action plan.`,
  },
];

// PhD orders promise about 60 or more sources. One research stage cannot verify that many within
// its time limit, so PhD proposals and dissertations get a second research stage that adds sources.
const PHD_EXTRA_RESEARCH = () => ({
  key: "research_more",
  kind: "research",
  appendNotes: true,
  label: "Verifying further sources",
  searchLimit: budget("PHD_EXTRA_SEARCH_LIMIT", 12, 3),
  maxTokens: 24000,
  task: `Doctoral depth needs a wider verified literature base. Find and verify further sources that are NOT already in the research notes, aiming for at least 30 more, chosen to fill the gaps in the coverage map: competing theories, recent studies (last five years), methodological studies and regional evidence.`,
});

// Master's work needs 35 to 50 sources (27 Dec 2026): 12 searches, then 8 more in a second short stage,
// because one request cannot finish 20 searches in its time limit.
const MASTERS_EXTRA_RESEARCH = () => ({
  ...PHD_EXTRA_RESEARCH(),
  searchLimit: budget("MASTERS_EXTRA_SEARCH_LIMIT", 8, 0),
  task: `Master's depth needs 35 to 50 verified sources. Count the verified sources in the research notes, then find and verify further sources that are NOT already there, until the total reaches at least 35 and every strand is covered. Fill the thinnest strands first: competing views, recent studies (last five years), methodological studies and regional evidence.`,
});

// The third PhD stage brings PhD work to 36 searches in all.
const PHD_FINAL_RESEARCH = () => ({
  ...PHD_EXTRA_RESEARCH(),
  key: "research_final",
  label: "Completing the source base",
  searchLimit: budget("PHD_FINAL_SEARCH_LIMIT", 12, 0),
  task: `Count the verified sources in the research notes. Doctoral depth needs at least 60. Find and verify further sources that are NOT already there until that is met, filling the thinnest strands first and looking for work that disagrees with the argument.`,
});

// The reference list contains only sources cited in the text, so PhD depth must come from the
// writing stages citing widely from the research notes (test runs cited only about 22).
const PHD_CITATION_TARGETS = {
  introduction: "PhD level: cite at least 10 distinct sources from the research notes in these sections.",
  literature: "PhD level: engage at least 40 distinct sources from the research notes, organised by theme and debate, and give this section about 35% of the main-body word budget.",
  methodology: "PhD level: justify the design and methods with at least 10 methodological sources from the research notes.",
  preliminaries: "PhD level: cite at least 12 distinct sources from the research notes in Chapter 1.",
  chapter2: "PhD level: engage at least 45 distinct sources from the research notes, organised by theme and debate, including sources not used in Chapter 1, and give this chapter about 30% of the main-body word budget.",
  chapter3: "PhD level: justify the philosophy, design and methods with at least 12 methodological sources from the research notes.",
  chapter5_6: "PhD level: compare the findings with at least 20 sources from the research notes, including sources not yet cited.",
};

export function stagesFor(actionType, level) {
  let stages = [];
  if (actionType === "audit_document") return []; // already written: goes straight to the audit
  if (actionType === "review_draft") return REVIEW_STAGES();
  if (actionType === "generate_proposal" || actionType === "complete_draft") stages = PROPOSAL_STAGES();
  else if (actionType === "compile_dissertation") stages = DISSERTATION_STAGES();
  else if (actionType === "simulate_data") return DATA_STAGES();
  if (level === "phd" && stages.length) {
    stages = stages.map((st) => (PHD_CITATION_TARGETS[st.key] ? { ...st, task: `${st.task} ${PHD_CITATION_TARGETS[st.key]}` } : st));
    stages.splice(1, 0, PHD_EXTRA_RESEARCH(), PHD_FINAL_RESEARCH());
  } else if (stages.length && normaliseLevel(level) === "masters") {
    stages.splice(1, 0, MASTERS_EXTRA_RESEARCH());
  }
  return stages;
}

export const DOC_TYPE = {
  generate_proposal: "proposal",
  complete_draft: "proposal",
  review_draft: "proposal",
  simulate_data: "field_data",
  compile_dissertation: "dissertation",
};

// The voice profile always governs the writing. What the customer supplies is context.
function voiceFor(input) {
  if (String(input.project_background || "").length > 100) {
    return `${MASTER_VOICE_PROFILE}
The customer's project background is supplied separately as context for the document. You may follow its regional spelling and subject terminology, but the voice profile above governs the writing.`;
  }
  return MASTER_VOICE_PROFILE;
}

// The playbook prompts, built from the job's saved inputs, plus the academic level's
// word cap and depth (level-based pricing, 10 Nov 2026).
export function basePrompts(actionType, input) {
  const prompts = playbookPrompts(actionType, input);
  return { ...prompts, user: prompts.user + levelInstructions(actionType, input.level) };
}

function playbookPrompts(actionType, input) {
  if (actionType === "complete_draft") {
    return { system: buildResearchSystemPrompt(voiceFor(input)), user: buildCompleteDraftUserPrompt(input) };
  }
  if (actionType === "review_draft") {
    return { system: buildReviewDraftSystemPrompt(MASTER_VOICE_PROFILE), user: buildReviewDraftUserPrompt(input) };
  }
  if (actionType === "generate_proposal") {
    return {
      system: buildResearchSystemPrompt(voiceFor(input)),
      user: buildResearchUserPrompt({
        researchTopic: input.research_topic,
        targetInstitution: input.target_institution,
        institutionGuidelines: input.institution_guidelines,
        sourceMaterial: input.source_material,
        projectBackground: input.project_background,
        whyYou: input.why_you,
        whyThem: input.why_them,
        whyNow: input.why_now,
        coverDetails: input.cover,
        planningWork: input.planning_work,
      }),
    };
  }
  if (actionType === "compile_dissertation") {
    return {
      system: buildDissertationSystemPrompt(voiceFor(input)),
      user: buildDissertationUserPrompt({
        approvedProposal: input.uploaded_proposal,
        fieldData: input.uploaded_field_data,
        transcripts: input.uploaded_transcripts,
        projectBackground: input.project_background,
        coverDetails: input.cover,
        targetInstitution: input.target_institution,
        institutionGuidelines: input.institution_guidelines,
      }),
    };
  }
  return {
    system: buildDataSystemPrompt(),
    user: buildDataUserPrompt({
      approvedProposal: input.uploaded_proposal,
      additionalContext: [input.research_topic, input.target_institution, input.project_background]
        .filter(Boolean)
        .join("\n\n"),
    }),
  };
}

const safe = (text) => String(text || "").replaceAll("</", "<\\/");

// Keeps the "document so far" within a sensible size; the earliest text matters least for continuity
// once the table of contents and the latest sections are visible.
function documentSoFar(text, maxChars = 90000) {
  const value = String(text || "");
  if (value.length <= maxChars) return value;
  const head = value.slice(0, 15000);
  const tail = value.slice(-(maxChars - 15000));
  return `${head}\n\n[... earlier sections omitted here for length; they are already written ...]\n\n${tail}`;
}

// The extra instructions for one stage, added after the playbook's own user prompt.
export function stagePrompt({ stage, stageNumber, stageCount, job, hasBackground }) {
  const header = `
=== STAGED GENERATION: STAGE ${stageNumber} OF ${stageCount} ===
This document is produced in stages, each in a separate request. The instructions in this block override any instruction above to deliver the complete document in a single reply, and any instruction to place the deliverable in final_document tags. Every other rule in the playbook, the citation rules and the voice profile still applies in full.`;

  if (stage.appendNotes) {
    const continuing = job.continuation
      ? `\nYour earlier reply for this stage was cut off. Its new entries are at the end of the notes below. Continue from where they stop, without repeating them.`
      : "";
    return `${header}

THIS STAGE: ${stage.task}
The research notes gathered so far are below. Do not repeat any source already listed.
<research_notes>
${safe(job.research_notes)}
</research_notes>
Do not write any part of the document itself. Inside <research_notes> and </research_notes> tags, write only:
1. Additional verified sources: one entry per NEW source, each with the full reference in the required citation style exactly as confirmed (include a DOI or URL only if you saw it in a search result), the strand it belongs to, and one or two sentences on the finding or argument it will support.
2. Coverage update: in a few lines, how the new sources change the coverage map and the argument map.
Keep everything outside the tags to a minimum.${continuing}`;
  }

  if (stage.kind === "research") {
    const continuing = job.continuation && job.research_notes
      ? `\nYour earlier research request was cut off. The notes gathered so far are below. Continue from where they stop, without repeating them, and complete every part of the notes.\n<notes_so_far>\n${safe(job.research_notes)}\n</notes_so_far>\n`
      : "";
    return `${header}

THIS STAGE: ${stage.task}
Do not write any part of the document itself in this stage. Instead, write complete research notes inside <research_notes> and </research_notes> tags. The later writing stages will rely on these notes and will have little or no web search, so make them complete and exact:
1. Guidelines: the institution's requirements you found (structure, length, citation style, formatting), or the fallback you will apply.
1b. Length budget: the word or page limit found (with its source) or the default from the LENGTH BUDGET rules, converted to words for the main body, and the number of words allocated to each main section of the whole document.
2. Verified sources: one entry per source, each with the full reference in the required citation style exactly as confirmed (include a DOI or URL only if you saw it in a search result), the strand it belongs to, and one or two sentences on the finding or argument it will support.
3. Coverage map: where the strands agree, where they clash, and the gap each leaves.
4. Draft aim, objectives and research questions (or, for a dissertation, the objectives restated from the proposal with the data mapped to each), and the planned heading structure for the whole document.
5. Argument map: for each research question or objective, the main claim, the evidence, the strongest counter-argument and the limit of the evidence.
6. Quality gate trial: one line per check, beginning with "Yes" or "No", with what will be done about any "No".
Keep everything outside the tags to a minimum.${continuing}`;
  }

  const notes = job.research_notes
    ? `\n<research_notes>\n${safe(job.research_notes)}\n</research_notes>\nCite only sources listed in these research notes${
        stage.searchLimit ? " or newly verified with web_search in this stage" : ""
      }, and copy their bibliographic details exactly.`
    : "";

  const soFar = job.document_text
    ? `\n<document_so_far>\n${safe(documentSoFar(job.document_text))}\n</document_so_far>`
    : "\nNothing has been written yet: this stage begins the document.";

  const continuing = job.continuation
    ? `\nIMPORTANT: your previous reply for this stage was cut off before it finished. The document so far ends at the point where it stopped, possibly mid-sentence. Continue from exactly that point, without repeating any text and without restarting the section heading, and then complete the rest of THIS STAGE.`
    : "";

  const clarity =
    stage.clarity && hasBackground
      ? `\nAfter the closing </section_text> tag, write the clarity note for the WHOLE document (as described in the CLARITY NOTE rules) inside <clarity_note> and </clarity_note> tags.`
      : "";
  const verification = stage.verification
    ? `\nAfter the closing </section_text> tag, write the reference check note (citation rule 8) inside <verification_note> and </verification_note> tags. It is for the customer only and must not appear inside the document.`
    : "";

  const budget = lengthTracker(job);

  return `${header}
${notes}
${soFar}
${budget}
THIS STAGE: ${stage.task}
Write only this stage's part of the document, inside <section_text> and </section_text> tags. Heading levels: a single # heading is used once, for the document title on the cover page; every chapter or main part (for example Abstract, Chapter One, References, each Appendix) is a ## heading; its numbered sections are ### headings; sub-sections are #### headings. Do not repeat anything already in the document so far. Keep the sections of this stage within their word allocation in the length budget in the research notes (or, where there are no research notes, the LENGTH BUDGET rules). Continue its heading levels, numbering and terminology, keep the golden thread with the earlier sections, and refer back to them where it helps. Keep any private planning to a few lines and begin writing promptly. Inside the tags write only document text: no greetings, no notes about stages and no remarks about what comes next.${continuing}${clarity}${verification}`;
}

// Words in the main body so far: from the first chapter or section 1 heading up to References.
// Cover page, contents and abstract come before it and are not counted.
export function mainBodyWords(text) {
  const t = String(text || "");
  const start = t.search(/^##\s+(1\b|1\.|chapter|introduction)/im);
  if (start < 0) return 0;
  const rest = t.slice(start);
  const end = rest.search(/^##\s+references\b/im);
  return (end < 0 ? rest : rest.slice(0, end)).split(/\s+/).filter(Boolean).length;
}

// A running word count against the level's cap, so each writing stage knows what is left.
// Without it, small caps (an undergraduate proposal's 4,000 words) were overshot by about a third.
function lengthTracker(job) {
  if (job.action_type === "review_draft") return "";
  const kind = KIND_FOR_ACTION[job.action_type];
  const cap = WORD_ALLOWANCE[kind]?.[normaliseLevel(job.input?.level)];
  if (!cap) return "";
  const used = mainBodyWords(job.document_text);
  const left = Math.max(0, cap - used);
  return `\nLENGTH CHECK: the main body may use at most ${cap.toLocaleString("en-GB")} words for this order (less if the institution's limit is lower). About ${used.toLocaleString("en-GB")} words of the main body are written so far, leaving about ${left.toLocaleString("en-GB")} for everything that remains, including the stages after this one. Plan this stage's sections to fit, and write more concisely rather than run over.\n`;
}
