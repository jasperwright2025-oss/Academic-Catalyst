// Checks the sources an answer cites, so every source carries an honest label:
//   verified    found in the OpenAlex scholarly database; reference details come from that record
//   found       the page appeared in this answer's web search; details are taken from the page
//   document    one of the user's uploaded documents
//   unconfirmed none of the above; the user is told to check it before use
import { findWork } from "@/lib/tools/openalex";

const clip = (v, n) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);

const normUrl = (u) =>
  String(u || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/[#?].*$/, "")
    .replace(/\/+$/, "");

function cleanSource(s) {
  return {
    n: Number(s?.n) || null,
    type: ["scholarly", "official", "web"].includes(s?.type) ? s.type : "web",
    title: clip(s?.title, 400),
    authors: Array.isArray(s?.authors) ? s.authors.map((a) => clip(a, 120)).filter(Boolean).slice(0, 25) : [],
    publisher: clip(s?.publisher, 200),
    year: clip(s?.year, 10),
    site: clip(s?.site, 200),
    url: /^https?:\/\//i.test(String(s?.url || "")) ? clip(s.url, 1000) : "",
    doi: clip(s?.doi, 200),
  };
}

/**
 * sources: what the model listed. searchResults: what the web search really returned this turn.
 * documents: the chat's uploaded documents ([{ name }]), cited as D1, D2...
 * Returns [{ n, status, kind, data }] in number order, only for numbers the reply actually cites.
 */
export async function checkSources({ sources, searchResults, documents, reply }) {
  const cited = new Set([...String(reply).matchAll(/\[(\d{1,2})\]/g)].map((m) => Number(m[1])));
  const seen = new Set((searchResults || []).map((r) => normUrl(r.url)));
  const list = (Array.isArray(sources) ? sources : []).map(cleanSource).filter((s) => s.n && cited.has(s.n));

  const checked = await Promise.all(
    list.slice(0, 20).map(async (s) => {
      if (s.type === "scholarly" || s.doi) {
        try {
          const paper = await findWork({ doi: s.doi, title: s.title, year: s.year });
          if (paper) return { n: s.n, status: "verified", kind: "paper", data: paper };
        } catch (err) {
          console.error("Source lookup error:", err?.status, err?.message);
        }
      }
      if (s.url && seen.has(normUrl(s.url))) return { n: s.n, status: "found", kind: "web", data: s };
      return { n: s.n, status: "unconfirmed", kind: "web", data: s };
    })
  );

  // Numbers cited in the reply with no listed source at all.
  for (const n of cited) {
    if (!checked.some((c) => c.n === n)) checked.push({ n, status: "unconfirmed", kind: "web", data: { title: "Source not listed", url: "" } });
  }

  const docsCited = new Set([...String(reply).matchAll(/\[D(\d{1,2})\]/g)].map((m) => Number(m[1])));
  const docs = (documents || [])
    .map((d, i) => ({ n: `D${i + 1}`, status: "document", kind: "document", data: { title: d.name } }))
    .filter((d, i) => docsCited.has(i + 1));

  return [...checked.sort((a, b) => a.n - b.n), ...docs];
}
