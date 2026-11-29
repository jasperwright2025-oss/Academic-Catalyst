// References and exports built in code from database records (used on the server and in the browser).

function apaAuthor(name) {
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  const last = parts.pop();
  const initials = parts.map((p) => `${p[0].toUpperCase()}.`).join(" ");
  return `${last}, ${initials}`;
}

function apaAuthors(authors) {
  const list = authors.map(apaAuthor);
  if (list.length === 0) return "";
  if (list.length === 1) return list[0];
  if (list.length <= 20) return `${list.slice(0, -1).join(", ")}, & ${list[list.length - 1]}`;
  return `${list.slice(0, 19).join(", ")}, ... ${list[list.length - 1]}`;
}

// APA 7th edition reference for a journal article (the common case).
export function apaReference(p) {
  const authors = apaAuthors(p.authors);
  const year = p.year ? `(${p.year})` : "(n.d.)";
  const title = p.title.replace(/\.$/, "");
  let source = "";
  if (p.journal) {
    source = ` *${p.journal}*`;
    if (p.volume) source += `, *${p.volume}*`;
    if (p.issue) source += `(${p.issue})`;
    if (p.pages) source += `, ${p.pages}`;
    source += ".";
  }
  const link = p.doi ? ` https://doi.org/${p.doi}` : p.landing_url ? ` ${p.landing_url}` : "";
  return `${authors ? `${authors} ` : ""}${year}. ${title}.${source}${link}`.replace(/\s+/g, " ").trim();
}

// In-text citation, e.g. (Nakato & Okello, 2021) or (Nakato et al., 2021).
export function inTextCitation(p) {
  const last = (n) => String(n).trim().split(/\s+/).pop();
  const a = p.authors;
  const who = a.length === 0 ? p.title.split(" ").slice(0, 3).join(" ") : a.length === 1 ? last(a[0]) : a.length === 2 ? `${last(a[0])} & ${last(a[1])}` : `${last(a[0])} et al.`;
  return `${who}, ${p.year || "n.d."}`;
}

export function risExport(papers) {
  return papers
    .map((p) =>
      [
        "TY  - JOUR",
        ...p.authors.map((a) => `AU  - ${a}`),
        `TI  - ${p.title}`,
        p.journal && `JO  - ${p.journal}`,
        p.year && `PY  - ${p.year}`,
        p.volume && `VL  - ${p.volume}`,
        p.issue && `IS  - ${p.issue}`,
        p.pages && `SP  - ${p.pages}`,
        p.doi && `DO  - ${p.doi}`,
        p.landing_url && `UR  - ${p.landing_url}`,
        p.abstract && `AB  - ${p.abstract}`,
        "ER  - ",
      ]
        .filter(Boolean)
        .join("\n")
    )
    .join("\n\n");
}

export function bibtexExport(papers) {
  const esc = (s) => String(s).replace(/[{}]/g, "");
  return papers
    .map((p) => {
      const key = `${(p.authors[0] || "anon").split(/\s+/).pop().replace(/[^A-Za-z]/g, "")}${p.year || ""}${p.id}`;
      const fields = [
        `  title = {${esc(p.title)}}`,
        p.authors.length && `  author = {${p.authors.map(esc).join(" and ")}}`,
        p.journal && `  journal = {${esc(p.journal)}}`,
        p.year && `  year = {${p.year}}`,
        p.volume && `  volume = {${p.volume}}`,
        p.issue && `  number = {${p.issue}}`,
        p.pages && `  pages = {${p.pages.replace("–", "--")}}`,
        p.doi && `  doi = {${p.doi}}`,
      ].filter(Boolean);
      return `@article{${key},\n${fields.join(",\n")}\n}`;
    })
    .join("\n\n");
}

// ---------- Other citation styles ----------
// Styles offered to users. APA 7th is the default everywhere.
export const CITATION_STYLES = [
  { key: "apa", label: "APA 7th" },
  { key: "harvard", label: "Harvard" },
  { key: "chicago", label: "Chicago (author-date)" },
  { key: "mla", label: "MLA 9th" },
  { key: "ieee", label: "IEEE" },
];
export const styleKey = (s) => (CITATION_STYLES.some((x) => x.key === s) ? s : "apa");

const nameParts = (name) => {
  const parts = String(name).trim().split(/\s+/);
  const last = parts.pop() || "";
  return { first: parts, last };
};
const initials = (first, dots = true) => first.map((p) => `${p[0].toUpperCase()}${dots ? "." : ""}`).join(dots ? " " : "");
const surname = (name) => nameParts(name).last;

function joinAnd(list, word = "and", serial = true) {
  if (list.length <= 1) return list.join("");
  if (list.length === 2) return `${list[0]} ${word} ${list[1]}`;
  return `${list.slice(0, -1).join(", ")}${serial ? "," : ""} ${word} ${list[list.length - 1]}`;
}

function styleAuthors(authors, style) {
  const a = authors || [];
  if (!a.length) return "";
  if (style === "harvard") {
    const list = a.map((n) => { const { first, last } = nameParts(n); return first.length ? `${last}, ${initials(first)}` : last; });
    return list.length > 3 ? `${list[0]} et al.` : joinAnd(list, "and", false);
  }
  if (style === "chicago") {
    const list = a.slice(0, 10).map((n, i) => { const { first, last } = nameParts(n); return i === 0 && first.length ? `${last}, ${first.join(" ")}` : n; });
    return a.length > 10 ? `${list.slice(0, 7).join(", ")}, et al.` : joinAnd(list, "and");
  }
  if (style === "mla") {
    const { first, last } = nameParts(a[0]);
    const lead = first.length ? `${last}, ${first.join(" ")}` : last;
    if (a.length === 1) return lead;
    if (a.length === 2) return `${lead}, and ${a[1]}`;
    return `${lead}, et al.`;
  }
  if (style === "ieee") {
    const list = a.map((n) => { const { first, last } = nameParts(n); return first.length ? `${initials(first)} ${last}` : last; });
    return list.length > 6 ? `${list[0]} et al.` : joinAnd(list, "and", list.length > 2);
  }
  return apaAuthors(a);
}

const doiLink = (p) => (p.doi ? `https://doi.org/${p.doi}` : p.landing_url || p.url || "");
const end = (s) => (/[.?!]$/.test(s) ? s : `${s}.`);

// Reference for a scholarly work (database record) in the chosen style. Italics are marked *like this*.
export function formatReference(p, style = "apa") {
  style = styleKey(style);
  if (style === "apa") return apaReference(p);
  const authors = styleAuthors(p.authors, style);
  const title = String(p.title || "Untitled").replace(/\.$/, "");
  const year = p.year || "n.d.";
  const link = doiLink(p);
  const vol = p.volume || "";
  const iss = p.issue || "";
  const pages = p.pages || "";
  let out;
  if (style === "harvard") {
    const src = p.journal ? `, *${p.journal}*${vol ? `, ${vol}` : ""}${iss ? `(${iss})` : ""}${pages ? `, pp. ${pages}` : ""}` : "";
    out = `${authors ? `${authors} ` : ""}(${year}) '${title}'${src}.${link ? ` Available at: ${link}.` : ""}`;
  } else if (style === "chicago") {
    const src = p.journal ? ` *${p.journal}*${vol ? ` ${vol}` : ""}${iss ? ` (${iss})` : ""}${pages ? `: ${pages}` : ""}.` : "";
    out = `${authors ? `${end(authors)} ` : ""}${year}. "${end(title)}"${src}${link ? ` ${link}.` : ""}`;
  } else if (style === "mla") {
    const src = p.journal ? ` *${p.journal}*,${vol ? ` vol. ${vol},` : ""}${iss ? ` no. ${iss},` : ""} ${year}${pages ? `, pp. ${pages}` : ""}.` : ` ${year}.`;
    out = `${authors ? `${end(authors)} ` : ""}"${end(title)}"${src}${link ? ` ${link.replace(/^https?:\/\//, "")}.` : ""}`;
  } else {
    const src = p.journal ? ` *${p.journal}*,${vol ? ` vol. ${vol},` : ""}${iss ? ` no. ${iss},` : ""}${pages ? ` pp. ${pages},` : ""} ${year}` : ` ${year}`;
    out = `${authors ? `${authors}, ` : ""}"${title}," ${src.trim()}${p.doi ? `, doi: ${p.doi}.` : link ? `. [Online]. Available: ${link}` : "."}`;
  }
  return out.replace(/\s+/g, " ").trim();
}

// In-text citation without brackets, e.g. "Nakato and Okello, 2021". IEEE uses the source number.
export function formatInText(p, style = "apa", number) {
  style = styleKey(style);
  if (style === "ieee") return `[${number ?? "?"}]`;
  if (style === "apa") return `(${inTextCitation(p)})`;
  const a = p.authors || [];
  const short = a.length ? String(a[0]).trim().split(/\s+/).slice(0, 3).join(" ") : String(p.title || "").split(" ").slice(0, 3).join(" ");
  const who = a.length === 0 ? short : a.length === 1 ? surname(a[0]) : a.length === 2 ? `${surname(a[0])} and ${surname(a[1])}` : `${surname(a[0])} et al.`;
  if (style === "mla") return `(${who})`;
  if (style === "chicago") return `(${who} ${p.year || "n.d."})`;
  return `(${who}, ${p.year || "n.d."})`;
}

// Reference for a web page or report seen in a web search (details taken from the page, not a database).
export function formatWebReference(s, style = "apa", accessed = new Date()) {
  style = styleKey(style);
  const who = String(s.publisher || (s.authors || []).join(", ") || "").trim();
  const year = s.year || "n.d.";
  const title = String(s.title || s.url).replace(/\.$/, "");
  const site = s.site && s.site !== who ? s.site : "";
  const date = accessed.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  let out;
  if (style === "harvard") out = `${who || title} (${year}) ${who ? `*${title}*. ` : ""}Available at: ${s.url} (Accessed: ${date}).`;
  else if (style === "chicago") out = `${who ? `${end(who)} ` : ""}${year}. "${end(title)}"${site ? ` ${end(site)}` : ""} ${s.url}.`;
  else if (style === "mla") out = `${who ? `${end(who)} ` : ""}"${end(title)}"${site ? ` *${site}*,` : ""} ${year}, ${s.url.replace(/^https?:\/\//, "")}.`;
  else if (style === "ieee") out = `${who ? `${who}, ` : ""}"${title}," ${site ? `${site}, ` : ""}${year}. [Online]. Available: ${s.url}`;
  else out = `${who ? `${end(who)} ` : ""}(${year}). *${title}*.${site ? ` ${site}.` : ""} ${s.url}`;
  return out.replace(/\s+/g, " ").trim();
}
