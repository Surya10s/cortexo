import { Fragment, type ReactNode } from "react";
import Link from "next/link";

// A small, SAFE markdown subset for articles: ## / ### headings, paragraphs, - lists, 1. lists, > quotes,
// **bold**, *italic* and [links](/path or https://...). It builds React elements (never raw HTML), and only
// allows internal paths or https links, so admin-entered text cannot inject markup or javascript: URLs.

export const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

const safeHref = (h: string) => (/^\/(?!\/)/.test(h) || /^https:\/\//i.test(h) ? h : null);

export function renderInline(text: string, keyBase = "i"): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0, m: RegExpExecArray | null, n = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${keyBase}-${n++}`;
    if (m[1] !== undefined) out.push(<strong key={k}>{m[1]}</strong>);
    else if (m[2] !== undefined) out.push(<em key={k}>{m[2]}</em>);
    else {
      const href = safeHref(m[4]);
      if (!href) out.push(m[3]);
      else if (href.startsWith("/")) out.push(<Link key={k} href={href}>{m[3]}</Link>);
      else out.push(<a key={k} href={href} target="_blank" rel="noopener noreferrer nofollow">{m[3]}</a>);
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

type Block = { t: "h2" | "h3" | "p" | "quote"; text: string } | { t: "ul" | "ol"; items: string[] };

export function parseBlocks(md: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  let list: { t: "ul" | "ol"; items: string[] } | null = null;
  const flushP = () => { if (para.length) blocks.push({ t: "p", text: para.join(" ") }); para = []; };
  const flushL = () => { if (list) blocks.push(list); list = null; };
  for (const raw of md.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();
    if (!line) { flushP(); flushL(); continue; }
    let m: RegExpExecArray | null;
    if ((m = /^(#{2,3})\s+(.+)$/.exec(line))) { flushP(); flushL(); blocks.push({ t: m[1].length === 2 ? "h2" : "h3", text: m[2] }); }
    else if ((m = /^[-*]\s+(.+)$/.exec(line))) { flushP(); if (list?.t !== "ul") { flushL(); list = { t: "ul", items: [] }; } list.items.push(m[1]); }
    else if ((m = /^\d+[.)]\s+(.+)$/.exec(line))) { flushP(); if (list?.t !== "ol") { flushL(); list = { t: "ol", items: [] }; } list.items.push(m[1]); }
    else if ((m = /^>\s?(.+)$/.exec(line))) { flushP(); flushL(); blocks.push({ t: "quote", text: m[1] }); }
    else { flushL(); para.push(line); }
  }
  flushP(); flushL();
  return blocks;
}

export const extractHeadings = (md: string) => parseBlocks(md).flatMap((b) => (b.t === "h2" ? [{ id: slugify(b.text), text: b.text }] : []));

export function Markdown({ source }: { source: string }) {
  return (
    <>
      {parseBlocks(source).map((b, i) => {
        switch (b.t) {
          case "h2": return <h2 key={i} id={slugify(b.text)} className="scroll-mt-28">{renderInline(b.text, `h${i}`)}</h2>;
          case "h3": return <h3 key={i}>{renderInline(b.text, `h${i}`)}</h3>;
          case "quote": return <blockquote key={i}>{renderInline(b.text, `q${i}`)}</blockquote>;
          case "ul": return <ul key={i}>{b.items.map((it, j) => <li key={j}>{renderInline(it, `l${i}-${j}`)}</li>)}</ul>;
          case "ol": return <ol key={i}>{b.items.map((it, j) => <li key={j}>{renderInline(it, `l${i}-${j}`)}</li>)}</ol>;
          default: return <Fragment key={i}><p>{renderInline(b.text, `p${i}`)}</p></Fragment>;
        }
      })}
    </>
  );
}
