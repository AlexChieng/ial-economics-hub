"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BiText, Zh } from "@/components/Zh";

const SRC_COLORS: Record<string, string> = {
  economist: "var(--harrow-wine)",
  ft: "#8c3b6a",
  bbc: "#a4161a",
  "wsj-markets": "var(--ink)",
  "wsj-world": "var(--harrow-blue)",
};

export type NewsItem = {
  source: string;
  source_id: string;
  title: string;
  link: string;
  description: string;
  pubDate: string;
  topic_tags: string[];
};

function tagLink(tag: string) {
  const m = tag.match(/(\d\.\d\.\d)/);
  const color = tag.includes("Unit 4") || /^4\./.test(tag) ? "gold" : tag.includes("2.") ? "blue" : "green";
  if (m) return <Link className={"chip " + color} href={`/#${m[1]}`}>📖 <BiText text={tag} /></Link>;
  return <span className="chip"><BiText text={tag} /></span>;
}

export default function NewsClient({ items }: { items: NewsItem[] }) {
  const [tag, setTag] = useState("");
  const [src, setSrc] = useState("");

  const tags = useMemo(() => {
    const m = new Map<string, number>();
    items.forEach((it) => it.topic_tags.forEach((t) => m.set(t, (m.get(t) || 0) + 1)));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [items]);

  const sources = useMemo(() => {
    const m = new Map<string, { name: string; n: number }>();
    items.forEach((it) => {
      const cur = m.get(it.source_id) || { name: it.source, n: 0 };
      cur.n += 1;
      m.set(it.source_id, cur);
    });
    return [...m.entries()];
  }, [items]);

  const filtered = items.filter((it) => (!tag || it.topic_tags.includes(tag)) && (!src || it.source_id === src));

  return (
    <>
      <div className="sticky top-[60px] z-30 -mx-1 mb-3 px-1 pt-2"
        style={{ background: "rgba(253,251,245,.94)", backdropFilter: "blur(8px)" }}>
      <div className="mb-2 flex flex-wrap gap-1.5">
        <button className={"rounded-full border px-3 py-1 text-[12.5px] font-semibold" + (!tag ? " on" : "")}
          style={!tag ? { background: "var(--harrow-navy)", color: "#fff", borderColor: "var(--harrow-navy)" } : { borderColor: "var(--harrow-line)", background: "var(--surface)" }}
          onClick={() => setTag("")}>All topics ({items.length})</button>
        {tags.map(([t, n]) => (
          <button key={t} className={"rounded-full border px-3 py-1 text-[12.5px] font-semibold" + (tag === t ? " on" : "")}
            style={tag === t ? { background: "var(--harrow-navy)", color: "#fff", borderColor: "var(--harrow-navy)" } : { borderColor: "var(--harrow-line)", background: "var(--surface)" }}
            onClick={() => setTag(tag === t ? "" : t)}><BiText text={t} /> ({n})</button>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-1.5 text-[12px]">
        <span style={{ color: "var(--harrow-muted)" }}>Source:</span>
        <button className={"rounded-full border px-2.5 py-0.5" + (!src ? " on" : "")}
          style={!src ? { background: "var(--harrow-navy)", color: "#fff", borderColor: "var(--harrow-navy)" } : { borderColor: "var(--harrow-line)", background: "var(--surface)" }}
          onClick={() => setSrc("")}>All</button>
        {sources.map(([id, s]) => (
          <button key={id} className={"rounded-full border px-2.5 py-0.5" + (src === id ? " on" : "")}
            style={src === id ? { background: "var(--harrow-navy)", color: "#fff", borderColor: "var(--harrow-navy)" } : { borderColor: "var(--harrow-line)", background: "var(--surface)" }}
            onClick={() => setSrc(src === id ? "" : id)}>{s.name.split(" · ")[0]} ({s.n})</button>
        ))}
        <span className="ml-auto" style={{ color: "var(--harrow-muted)" }}>{filtered.length} stories</span>
      </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filtered.map((it, i) => (
          <article key={i} className="card fade-in" style={{ borderLeft: `5px solid ${SRC_COLORS[it.source_id] || "var(--harrow-gold)"}` }}>
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide"
              style={{ color: SRC_COLORS[it.source_id] || "var(--harrow-gold)" }}>
              <span className="inline-block h-2 w-2 rounded-full" style={{ background: SRC_COLORS[it.source_id] || "var(--harrow-gold)" }} />
              {it.source.split(" · ")[0]}
              <span className="font-normal" style={{ color: "var(--harrow-muted)" }}>· {it.pubDate}</span>
            </div>
            <h3 className="mt-1.5 text-[16px] font-bold leading-snug">{it.title}</h3>
            <p className="mt-1.5 text-[13.5px]" style={{ color: "var(--harrow-muted)" }}>
              {it.description?.slice(0, 420)}
            </p>
            <div className="mt-2.5">{it.topic_tags.map((t, j) => <span key={j}>{tagLink(t)}</span>)}</div>
            <a className="mt-2.5 inline-block text-[13px] font-semibold" href={it.link} target="_blank" rel="noreferrer">
              Read original <Zh>阅读原文</Zh> →
            </a>
          </article>
        ))}
        {filtered.length === 0 && <div className="note">No stories match this filter.</div>}
      </div>
    </>
  );
}
