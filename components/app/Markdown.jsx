"use client";

import { useMemo } from "react";
import { Marked } from "marked";

// Renders an assistant reply. Raw HTML in the text is shown as text, links open only http(s)
// addresses in a new tab, and source numbers such as [2] or [D1] become links to the source list.
const marked = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      if (!/^https?:\/\//i.test(String(href || ""))) return text;
      const safeHref = String(href).replace(/"/g, "%22");
      const t = title ? ` title="${String(title).replace(/"/g, "&quot;")}"` : "";
      return `<a href="${safeHref}"${t} target="_blank" rel="noopener noreferrer">${text}</a>`;
    },
    image({ text }) {
      return text || "";
    },
  },
});

export default function Markdown({ text, anchorPrefix }) {
  const html = useMemo(() => {
    const source = String(text || "").replace(/</g, "&lt;");
    let out = marked.parse(source);
    if (anchorPrefix) {
      out = out.replace(/\[(D?\d{1,2})\]/g, (_, n) => `<sup><a href="#${anchorPrefix}-${n}" class="cite">[${n}]</a></sup>`);
    }
    return out;
  }, [text, anchorPrefix]);
  return <div className="answer-body" dangerouslySetInnerHTML={{ __html: html }} />;
}
