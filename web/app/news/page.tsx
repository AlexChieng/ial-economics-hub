import Link from "next/link";
import { loadNews } from "@/lib/loadData";
import { Zh } from "@/components/Zh";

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
  if (m) return <Link className={"chip " + color} href={`/booklet/#${m[1]}`}>📖 {tag}</Link>;
  return <span className="chip">{tag}</span>;
}

export default function NewsPage() {
  const d = loadNews();
  const srcStatus = d.sources
    .map((s) => `${s.id}:${s.status === "ok" ? "✓" : "（部署海外后启用）"}`)
    .join(" · ");
  return (
    <div className="container-x py-8">
      <section className="fade-in">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold">📰 最新财经新闻</h1>
            <p className="mt-1.5 text-sm" style={{ color: "var(--harrow-muted)" }}>
              学生点进来看世界上正在发生什么——每则新闻自动打上考纲章节标签，点击跳转对应复习页。
            </p>
          </div>
          <div>
            <span className="chip navy">共 {d.count} 条</span>
            <span className="chip yr">⚡ 考点雷达自动打标</span>
            <span className="chip wine">版权合规：只发摘要+链接</span>
          </div>
        </div>
        <div className="note">⏱ 数据源状态：{srcStatus}。The Economist / FT / BBC 已配置，部署到海外服务器后自动启用。</div>
      </section>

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
              阅读原文 Read original →
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
