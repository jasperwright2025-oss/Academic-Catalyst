// Institution guidelines library (added 29 Dec 2026).
// One approved rule sheet per institution and document type, kept in the
// institution_guidelines table and offered to every client who names that
// institution, so clients need not upload the same guidelines again and each
// document carries a short checked summary instead of the full text.
// New sheets are written by the COO from client uploads, checked by the Auditor
// and approved by Simon before they go in; old versions are marked "retired".

export const DOC_TYPE_FOR_ACTION = {
  generate_proposal: "proposal",
  complete_draft: "proposal",
  review_draft: "proposal",
  improve_draft: "proposal",
  compile_dissertation: "dissertation",
};

export function normaliseInstitution(text) {
  return ` ${String(text || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()} `;
}

// An alias matches only as whole words, so "umi" does not match "Kumi University".
export function aliasMatches(institution, alias) {
  const hay = normaliseInstitution(institution);
  const needle = normaliseInstitution(alias);
  return needle.trim().length >= 2 && hay.includes(needle);
}

// Returns the approved rule sheet for this institution and document type, or null.
export async function findGuidelines(admin, institution, actionType) {
  const docType = DOC_TYPE_FOR_ACTION[actionType];
  if (!docType || !String(institution || "").trim()) return null;
  const { data, error } = await admin
    .from("institution_guidelines")
    .select("id, institution, aliases, document_type, version_label, rules, source_note")
    .eq("status", "approved")
    .eq("document_type", docType);
  if (error || !data?.length) return null;
  const hits = data.filter((row) => (row.aliases || []).concat(row.institution).some((a) => aliasMatches(institution, a)));
  if (!hits.length) return null;
  // The longest matching alias is the most specific match.
  const score = (row) => Math.max(...(row.aliases || []).concat(row.institution).filter((a) => aliasMatches(institution, a)).map((a) => a.length));
  return hits.sort((a, b) => score(b) - score(a))[0];
}

// The text given to the writer and the auditor in place of an upload.
export function libraryGuidelinesText(row) {
  return `${row.institution}: ${row.document_type} guidelines (${row.version_label}). Summary checked by Academic Catalyst from the institution's own document${row.source_note ? `; ${row.source_note}` : ""}.\n\n${row.rules}`;
}
