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

// Paid documents only: put guidelines the client uploaded on the review list, so the Auditor can
// check them in its morning run and draft a rule sheet for Simon to approve. The same text is
// listed once. Free previews are never listed. Failures are logged and never stop the document.
export async function queueGuidelinesReview(admin, { jobId, input, actionType }) {
  try {
    if (!input || input.guidelines_source !== "client" || !input.institution_guidelines) return;
    const docType = DOC_TYPE_FOR_ACTION[actionType];
    if (!docType) return;
    const { createHash } = await import("node:crypto");
    const text = String(input.institution_guidelines);
    const textHash = createHash("sha256").update(text.replace(/\s+/g, " ").trim().toLowerCase()).digest("hex");
    const { error } = await admin.from("guideline_reviews").insert({
      job_id: jobId || null,
      institution: String(input.target_institution || "").slice(0, 300),
      document_type: docType,
      guidelines: text.slice(0, 30000),
      text_hash: textHash,
    });
    if (error && error.code !== "23505") console.error("Guidelines review queue error:", error);
  } catch (err) {
    console.error("Guidelines review queue error:", err);
  }
}
