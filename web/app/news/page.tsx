import Link from "next/link";
import { loadNews } from "@/lib/loadData";
import { Zh } from "@/components/Zh";
import PageHero from "@/components/PageHero";

const SRC_COLORS: Record<string, string> = {
  economist: "var(--harrow-wine)",
  ft: "#8c3b6a",
  bbc: "#a4161a",
  "wsj-markets": "var(--harrow-navy)",
  "wsj-world": "var(--harrow-blue)",
};

function tagLink(tag: string) {
  const m = tag.match(/(\d\.\d\.\d)/);
  const color = tag.includes("Unit 4") || /^4\./.test(tag) ? "gold" : tag.includes("2.") ? "blue" : "green";
  if (m) return <Link className={"chip " + color} href={`/#${m[1]}`}>📖 {tag}</Link>;
  return <span className="chip">{tag}</span>;
}

export default function NewsPage() {
  const d = loadNews();
  return (
    <div className="container-x py-6">
      <PageHero
        eyebrow="FINANCIAL NEWS · EXAM-LINKED"
        title="Economics in the News"
        zh="财经新闻"
        desc={
          <>
            What the world economy is doing right now — every story tagged with the specification section it illustrates.{" "}
            <Zh>世界正在发生什么——每则新闻都标注了它对应的考纲章节，点击跳转复习。</Zh>
          </>
        }
        stats={[
          <span key="c"><b>{d.count}</b> stories</span>,
          <span key="t">exam-linked tags</span>,
          <span key="l">summary + original link</span>,
        ]}
      />

      <div className="grid grid-cols-1 gap-4">
        {d.items.map((it, i) => (
          <article key={i} className="card fade-in" style={{ borderLeft: `5px solid ${SRC_COLORS[it.source_id] || "var(--harrow-gold)"}` }}>
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide"
              style={{ color: SRC_COLORS[it.source_id] || "var(--harrow-gold)" }}>
              <span className="inline-block h-2 w-2 rounded-full" style={{ background: SRC_COLORS[it.source_id] || "var(--harrow-gold)" }} />
              {it.source}
              <span className="font-normal" style={{ color: "var(--harrow-muted)" }}>· {it.pubDate}</span>
            </div>
            <h3 className="mt-1.5 text-[16px] font-bold leading-snug">{it.title}</h3>
            <p className="mt-1.5 text-[13.5px]" style={{ color: "var(--harrow-muted)" }}>
              {it.description?.slice(0, 420)}
            </p>
            <div className="mt-2.5">{it.topic_tags.map((t, j) => <span key={j}>{tagLink(t)}</span>)}</div>
            <a className="mt-2.5 inline-block text-[13px] font-semibold" href={it.link} target="_blank" rel="noreferrer">
              Read original 阅读原文 →
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
