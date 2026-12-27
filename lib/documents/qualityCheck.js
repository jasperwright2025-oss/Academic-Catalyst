// Automatic quality checks run in code on every finished document, before it is saved.
// They do not depend on the AI that wrote the document, and they never stop delivery:
//   - Reference check: each entry in the reference list is looked up in OpenAlex. The customer's
//     reference check note says how many matched and lists the ones to check by hand.
//   - Style scan: banned vocabulary, dashes used as punctuation, placeholders and text addressed
//     to the customer. These go into an internal report for the Auditor, not to the customer.
//   - Quality gate: the AI's own five-check result from the research notes is kept in the report.
// Any failure here is logged and skipped, so a check can never hold up a customer's document.
import { findWork } from "@/lib/tools/openalex";

const MAX_REFERENCES = 90;
const PARALLEL = 6;

// Keep in step with "Never use" in lib/prompts/voiceProfile.js.
const BANNED = [
  "leverage", "utilise", "utilize", "holistic", "synergize", "synergise", "paradigm shift", "thought leader",
  "arguably", "perhaps", "somewhat", "it is worth noting that", "in order to", "it could be argued", "delve",
  "intricate", "underscore", "meticulous", "commendable", "pivotal", "showcase", "tapestry", "realm",
  "multifaceted", "nuanced", "foster", "robust", "innovative", "comprehensive", "seamless", "cutting-edge",
  "crucial", "vital", "testament", "embark", "beacon", "cornerstone", "harness", "unlock", "elevate",
  "game-changer", "plays a key role", "plays a crucial role", "plays a vital role", "in today's world",
  "in today's fast-paced world", "it is important to note", "valuable insights", "a paucity of research",
];

const PLACEHOLDERS = /\[(?:ADD|INSERT|TBC|TODO|CHECK|NAME|DATE)[^\]]*\]|\bXX+\b|lorem ipsum/gi;
const CUSTOMER_TALK = /\b(?:I hope this helps|let me know|feel free to|as an AI|happy to help)\b/gi;

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/'/g, "['’]");
}

// The text under the References heading, up to the next main heading.
export function referenceEntries(text) {
  const lines = String(text || "").split("\n");
  const start = lines.findIndex((l) => /^#{1,3}\s*\**\s*(references|reference list|bibliography)\b/i.test(l.trim()));
  if (start < 0) return [];
  const out = [];
  for (let i = start + 1; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (/^#{1,2}\s/.test(line)) break;
    if (/^#{3,}\s/.test(line)) continue;
    const entry = line.replace(/^([-*]|\d+[.)])\s+/, "").replace(/\*/g, "").trim();
    if (entry.length >= 25 && /\b(19|20)\d{2}\b|n\.d\./i.test(entry)) out.push(entry);
  }
  return out;
}

// Pulls a DOI, year and title from a reference in APA, Harvard or a similar author-date style.
export function parseReference(entry) {
  const doi = (entry.match(/\b10\.\d{4,9}\/[^\s,;]+/) || [""])[0].replace(/[.)]+$/, "");
  const yearMatch = entry.match(/\((\d{4})[a-z]?(?:,[^)]*)?\)|\b(\d{4})[a-z]?\.\s/);
  const year = yearMatch ? yearMatch[1] || yearMatch[2] : "";
  let title = "";
  if (yearMatch) {
    const after = entry.slice(yearMatch.index + yearMatch[0].length).replace(/^[.\s]+/, "");
    title = after.split(/\.\s|\?\s|\.$/)[0];
  } else {
    title = entry.split(/\.\s/)[1] || "";
  }
  return { doi, year, title: title.replace(/^["“]|["”]$/g, "").trim() };
}

async function checkReferences(text, deadline) {
  const entries = referenceEntries(text).slice(0, MAX_REFERENCES);
  const results = [];
  let next = 0;
  async function worker() {
    while (next < entries.length && Date.now() < deadline) {
      const entry = entries[next];
      next += 1;
      const ref = parseReference(entry);
      let matched = null;
      try {
        if (ref.doi || ref.title.length >= 12) matched = await findWork(ref);
      } catch {
        matched = undefined; // lookup failed: counted as not checked
      }
      results.push({ entry, matched: matched === undefined ? null : Boolean(matched), checked: matched !== undefined });
    }
  }
  await Promise.all(Array.from({ length: PARALLEL }, worker));
  const checked = results.filter((r) => r.checked);
  return {
    total: entries.length,
    checked: checked.length,
    matched: checked.filter((r) => r.matched).length,
    unmatched: checked.filter((r) => !r.matched).map((r) => r.entry.slice(0, 220)),
  };
}

export function styleScan(text) {
  const body = String(text || "");
  const banned = [];
  for (const term of BANNED) {
    const count = (body.match(new RegExp(`\\b${escapeRe(term)}\\b`, "gi")) || []).length;
    if (count) banned.push({ term, count });
  }
  const significant = (body.match(/\bsignificant(ly)?\b/gi) || []).length;
  // A dash with spaces around it, or an em dash, used as sentence punctuation.
  const dashes = (body.match(/\s[–—]\s|\w—\w/g) || []).length;
  const placeholders = [...new Set(body.match(PLACEHOLDERS) || [])].slice(0, 20);
  const customerTalk = [...new Set(body.match(CUSTOMER_TALK) || [])];
  return { banned, significant_uses: significant, dashes, placeholders, customer_talk: customerTalk };
}

// The AI's own quality gate lines ("Yes ..." / "No ...") from the research notes.
function gateResult(notes) {
  const lines = String(notes || "").split("\n");
  const at = lines.findIndex((l) => /quality gate/i.test(l));
  if (at < 0) return null;
  return lines
    .slice(at + 1, at + 9)
    .map((l) => l.trim().replace(/^[-*\d.)\s]+/, ""))
    .filter((l) => /^(yes|no)\b/i.test(l))
    .map((l) => l.slice(0, 200));
}

/**
 * Runs all checks within the time allowed. Never throws.
 * Returns { report, referenceNote } where referenceNote is extra text for the customer's
 * reference check note (empty when there is no reference list).
 */
export async function runQualityChecks({ text, researchNotes, seconds = 90 }) {
  const report = { version: 1, checked_at: new Date().toISOString() };
  let referenceNote = "";
  try {
    report.style = styleScan(text);
  } catch (err) {
    report.style_error = String(err?.message || err);
  }
  report.quality_gate = gateResult(researchNotes);
  try {
    const refs = await checkReferences(text, Date.now() + seconds * 1000);
    report.references = refs;
    if (refs.total) {
      const lines = [
        `Automatic database check: ${refs.matched} of ${refs.total} references matched a record in OpenAlex, an open scholarly database.`,
      ];
      if (refs.checked < refs.total) lines.push(`${refs.total - refs.checked} could not be checked in time.`);
      if (refs.unmatched.length) {
        lines.push(
          "These did not match. Books, reports, theses, government documents and web pages are often missing from the database, so a missing match does not mean the source is wrong, but check each one by hand before submission:"
        );
        refs.unmatched.forEach((e) => lines.push(`- ${e}`));
      }
      referenceNote = lines.join("\n");
    }
  } catch (err) {
    report.references_error = String(err?.message || err);
  }
  return { report, referenceNote };
}
