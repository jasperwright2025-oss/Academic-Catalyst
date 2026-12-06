// The shareable Topic Validator score card: four scores and a verdict, carried in the link.
// The topic itself is never put in the link, so a student shares their scores, not their idea.

export const CRITERIA = [
  ["c", "Clarity"],
  ["o", "Originality"],
  ["r", "Relevance"],
  ["f", "Feasibility"],
];

export const VERDICTS = {
  ready: "Ready to go",
  refine: "Worth refining",
  rethink: "Needs rethinking",
};

const clampScore = (v) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 1 && n <= 5 ? n : null;
};

// From a Topic Validator result to the share link's query string.
export function shareQuery(output, ref) {
  const p = new URLSearchParams();
  for (const [key, name] of CRITERIA) {
    const s = (output?.scores || []).find((x) => String(x.criterion).toLowerCase() === name.toLowerCase());
    const n = clampScore(s?.score);
    if (n) p.set(key, String(n));
  }
  if (VERDICTS[output?.verdict]) p.set("v", output.verdict);
  if (ref) p.set("ref", ref);
  return p.toString();
}

// From a link's query (an object or URLSearchParams) to safe values for the page and the image.
export function readScores(query) {
  const get = (k) => (typeof query?.get === "function" ? query.get(k) : query?.[k]);
  const scores = CRITERIA.map(([key, name]) => ({ key, name, score: clampScore(get(key)) }));
  const v = String(get("v") || "");
  const verdict = VERDICTS[v] ? v : null;
  const ref = /^[A-Z2-9]{6}$/.test(String(get("ref") || "")) ? String(get("ref")) : null;
  return { scores, verdict, ref, valid: scores.every((s) => s.score) };
}
