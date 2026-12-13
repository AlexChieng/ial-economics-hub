import Link from "next/link";
import { loadNews } from "@/lib/loadData";
import { Zh } from "@/components/Zh";

function tagLink(tag: string) {
  const m = tag.match(/(\d\.\d\.\d)/);
  if (m) return <Link className="chip" href={`/booklet/#${m[1]}`}>📖 {tag}</Link>;
  return <span className="chip">📖 {tag}</span>;
}

export default function NewsPage() {
  const d = loadNews();
  const srcStatus = d.sources
    .map((s) => `${s.id}:${s.status === "ok" ? "✓" : "（部署海外后启用）"}`)
    .join(" · ");
  return (
    <div className="mx-auto max-w-[1020px] px-4 py-6">
      <h1 className="text-2xl font-bold">最新财经新闻</h1>
      <p className="mt-1 text-sm" style={{ color: "var(--harrow-muted)" }}>
        学生点进来看世界上正在发生什么——每则新闻自动打上考纲章节标签，点击跳转对应复习页。
      </p>
      <div className="mt-3">
        <span className="chip">共 {d.count} 条</span>
        <span className="chip yr">考点雷达自动打标</span>
        <span className="chip" style={{ background: "var(--harrow-wine)", color: "#fff", borderColor: "var(--harrow-wine)" }}>版权合规：只发摘要+原文链接</span>
      </div>
      <div className="note">⏱ 数据源状态：{srcStatus}。The Economist / FT / BBC 已配置，部署到海外服务器后自动启用。</div>

      {d.items.map((it, i) => (
        <div key={i} className="card mb-3" style={{ borderLeft: "4px solid var(--harrow-gold)" }}>
          <div className="text-xs tracking-wide" style={{ color: "var(--harrow-gold)" }}>
            {it.source} · {it.pubDate}
          </div>
          <h4 className="text-[15px] font-bold">{it.title}</h4>
          <p className="text-[13px]" style={{ color: "var(--harrow-muted)" }}>
            {it.description?.slice(0, 400)}
          </p>
          <div>{it.topic_tags.map((t, j) => <span key={j}>{tagLink(t)}</span>)}</div>
          <div className="mt-1.5 text-xs">
            <a href={it.link} target="_blank" rel="noreferrer">阅读原文 Read original →</a>
          </div>
        </div>
      ))}
    </div>
  );
}
