-- Institution guidelines library (29 Dec 2026).
-- One approved rule sheet per institution and document type. Read and written only by the
-- server with the service role: RLS is on and no policies are granted.
create table if not exists public.institution_guidelines (
  id uuid primary key default gen_random_uuid(),
  institution text not null,
  aliases text[] not null default '{}',
  document_type text not null check (document_type in ('proposal', 'dissertation')),
  version_label text not null,
  rules text not null,
  source_note text,
  status text not null default 'approved' check (status in ('approved', 'retired')),
  approved_by text,
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.institution_guidelines enable row level security;

create unique index if not exists institution_guidelines_one_approved
  on public.institution_guidelines (institution, document_type)
  where status = 'approved';

insert into public.institution_guidelines
  (institution, aliases, document_type, version_label, rules, source_note, approved_by, approved_at)
values
(
  'Uganda Management Institute',
  array['Uganda Management Institute', 'UMI'],
  'proposal',
  '2025 revision',
  $rules$
GENERAL
- A proposal is written in the future tense. It has three chapters: Introduction, Literature Review and Methodology.
- Length: 15 to 25 pages of main text and references, in Times New Roman 12, 1.5 line spacing. The title page, table of contents and acronyms are not counted.
- Citations and references: the latest APA style throughout.

TITLE PAGE
- Title of 15 to 20 words that names the key variables and the geographical scope; it may have a main title and a sub-title.
- Below the title: "By:", the student's name, "Reg. number", "Supervisor(s)" with names and titles, then: "A research proposal submitted to the School of [school] in partial fulfilment of the requirements for the award of the degree of [course and specialisation] of Uganda Management Institute", then month and year. Leave blank lines for any detail the client has not supplied.

PRELIMINARY PAGES
- Only a table of contents and a list of acronyms or abbreviations. "TABLE OF CONTENTS" in capitals, bold and centred, with page numbers right-aligned, listing all headings and sub-headings.

CHAPTER ONE: INTRODUCTION (chapter title in capitals and centred)
- Introduction of not more than one page, giving a general view of the issue, the problem and the objective, and ending with the structure of the proposal and of chapter one.
- Background to the study covering historical, theoretical, conceptual and contextual perspectives.
- Problem statement of not more than one page, in five steps: the ideal situation; the efforts made to reach it; the prevailing situation, with verifiable evidence; the adverse impact that makes the problem urgent; the knowledge gap.
- General objective (or "purpose") naming the key variables, the kind of analysis (for example influence, relationship, effect) and the context, and matching the title. Then at least two specific objectives, aligned with the conceptual framework.
- Research questions matching the specific objectives in number, variables and context. Their wording decides the approach: "why" and "how" for qualitative, "what" for mixed methods, "to what extent" for quantitative.
- Hypotheses for quantitative questions only, testable and stated in null form, aligned with the research questions.
- A short justification of the study (the guidelines' overview lists it among the contents of chapter one).
- Significance: contributions to theory, policy or practice, naming the users (for example scholars, practitioners) and how each will use the knowledge.
- Scope: geographical, time and content scope, each with a scientific justification.

CHAPTER TWO: LITERATURE REVIEW (chapter title in capitals and centred)
- Four sections: an introduction stating the purpose of the review, the type of review and the sources; a theoretical review of alternative theories with their assumptions, past applications, strengths and weaknesses; an empirical review, organised by objectives or themes, giving each study's context, purpose, theory, method, findings, arguments and gaps; and a summary of trends that identifies the contextual, theoretical, conceptual or methodological gaps.
- Studies reviewed should be not more than five years old.
- The review should lead to the conceptual framework.

CHAPTER THREE: METHODOLOGY (chapter title in capitals and centred; section titles in sentence case)
- Introduction to the chapter.
- Research approach (quantitative, qualitative or mixed), with its philosophical underpinning and a scientific justification driven by the research questions.
- Research design aligned with the objectives, justified.
- Study population: unit of analysis, unit of observation, geographical boundary and time frame; categories defined and numbered, with a justification for each.
- Sample size for the whole sample and for each category by a clearly justified method, showing how it was applied; quantitative and qualitative samples are justified differently.
- Sampling methods for each category (probability for quantitative, non-probability for qualitative), each justified and with its procedure described.
- Data collection methods matched to each data source, with the value each adds.
- Data collection instruments: structure and kind of questions, aligned with the variables or issues.
- Measurement of variables.
- Data collection procedure from proposal defence through ethical clearance and site approvals to sampling and administering the tools.
- Data analysis methods, justified, with the procedure; for mixed methods, how the two analyses complement each other.
- Quality control: validity and reliability for quantitative data; trustworthiness (credibility, transferability, dependability, confirmability) for qualitative data, with the procedure for each.
- Ethical considerations: the ethical issues (harm, privacy, bias, intellectual property, dishonesty, subjectivity) and the measures for each (beneficence, voluntary participation, informed consent, confidentiality, anonymity), with a summary of the frameworks in the appendices.

REFERENCES
- All works cited, in the latest APA style.

APPENDICES
- Data collection instruments; plagiarism report (provided by the student); risk management plan (risks, mitigation, monitoring); community engagement plan (objectives, audience, strategies, activities, communication); research dissemination plan (objectives, audience, key messages, methods, activities, resources, budget, evaluation); work plan, preferably as a Gantt chart; activity-based budget; informed consent form. Leave budget amounts for the student to cost if not supplied.
$rules$,
  'UMI Revised guidelines for proposal and dissertation writing, 2025; supplied by a client on 28 Dec 2026',
  'Simon Watti (COO Desk chat, 29 Dec 2026)',
  now()
),
(
  'Uganda Management Institute',
  array['Uganda Management Institute', 'UMI'],
  'dissertation',
  '2025 revision',
  $rules$
GENERAL
- A dissertation is written in the past tense, after the research. It keeps the first three chapters of the proposal, rewritten in the past tense, and adds Chapter Four (presentation, analysis and interpretation of results) and Chapter Five (summary, discussions, conclusions and recommendations).
- Length and format: the guidelines give two figures. One passage says 50 to 100 pages, double spaced; the size and formatting section says not less than 60 pages of main text, Times New Roman 12, 1.5 spaced, with at least 60% of the pages in Chapters Four and Five, excluding preliminary pages, references and appendices. Follow the size and formatting section and tell the client in the clarity note to confirm the spacing with the supervisor.
- Citations, tables and figures: the latest APA style.

COVER AND TITLE PAGE
- Cover: title, author's name, and month and year of submission in capitals; course name and year on the spine.
- Title page: title of not more than 20 words, author's name and registration number, the statement "A dissertation submitted to the School of [school] in partial fulfilment of the requirements for the award of the degree of [course and specialisation] of Uganda Management Institute", and month and year of submission. Leave blank lines for any detail the client has not supplied.

PRELIMINARY PAGES
- Table of contents, list of tables, list of figures, list of appendices, acronyms and abbreviations (international forms, for example UGX), and an abstract of not more than one page covering the problem, gap, objectives, methodology, key findings and recommendations.
- The declaration, approval, dedication and acknowledgements are personal pages signed or written by the candidate and supervisors. Do not write them; tell the client to add them.

CHAPTER FOUR: PRESENTATION, ANALYSIS AND INTERPRETATION OF RESULTS (title in capitals and centred; section titles bold, aligned left)
- Introduction to the chapter.
- For quantitative results: response rate and its adequacy, then a description of respondents, then results by objective. For qualitative results: a description of participants, then results.
- Interpretation draws out trends and patterns and their meaning for each research question. For mixed methods, the purpose and order of mixing decide the order of presentation.

CHAPTER FIVE: SUMMARY, DISCUSSIONS, CONCLUSIONS AND RECOMMENDATIONS (title in capitals and centred; section titles bold, aligned left)
- Introduction, then: summary of results by objective; discussion comparing the results with theory and earlier studies, in the researcher's own voice, by objective; conclusions by objective, in the present tense, broader than the findings and not restating them; recommendations derived from the conclusions, relevant and feasible, prescriptive for practice and policy; limitations of the study and areas for further research.

REFERENCES AND APPENDICES
- One reference list with the proposal's references and new ones, in the latest APA style.
- Appendices after the references, in the order they are cited: those from the proposal plus new ones such as the ethical clearance letter.
$rules$,
  'UMI Revised guidelines for proposal and dissertation writing, 2025; supplied by a client on 28 Dec 2026',
  'Simon Watti (COO Desk chat, 29 Dec 2026)',
  now()
)
on conflict do nothing;
