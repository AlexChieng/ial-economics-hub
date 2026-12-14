import Link from "next/link";
import { loadStrategies } from "@/lib/loadData";
import { Zh } from "@/components/Zh";
import PageHero from "@/components/PageHero";

const TIER = {
  1: { label: "Tier 1 · 得分引擎", sub: "Green · do first 最先攻", color: "var(--harrow-green)", bg: "#eef7f0", desc: "已知分值前 50% —— 先攻，拿大头" },
  2: { label: "Tier 2 · 高产出", sub: "Amber · next 次优先", color: "var(--harrow-gold)", bg: "#fdf3e3", desc: "累计 50%–80% —— 第二波巩固" },
  3: { label: "Tier 3 · 收尾", sub: "Red · last 最后收尾", color: "var(--harrow-wine)", bg: "#f9eef0", desc: "其余章节 —— 考前查漏补缺" },
} as const;

export default function StrategiesPage() {
  const { totalMarks, totalQuestions, tiers } = loadStrategies();
  const tierRows = [1, 2, 3].map((t) => tiers.filter((r) => r.tier === t));
  const micro = tiers.filter((r) => ["1", "3"].includes(r.section[0]));
  const macro = tiers.filter((r) => ["2", "4"].includes(r.section[0]));
  const part = (rows: typeof tiers, n: number) => rows.slice(0, n);

  return (
    <div className="container-x py-6">
      <PageHero
        eyebrow="DATA-DRIVEN PLAN · PAST-PAPER MARKS"
        title="Revision Strategies"
        zh="复习策略"
        desc={
          <>
            Topics ranked by the marks they have actually carried in the question bank — revise in the order the marks are.
            <Zh> 按真题实际考分给章节排序——按分数分布的顺序复习。</Zh>
          </>
        }
        stats={[
          <span key="s"><b>{tiers.length}</b> 节</span>,
          <span key="q"><b>{totalQuestions}</b> 道真题</span>,
          <span key="m"><b>{totalMarks.toLocaleString()}</b> 已知分值</span>,
        ]}
      />

      {/* 方法说明 RAG 卡 */}
      <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
        {tierRows.map((rows, i) => {
          const t = TIER[(i + 1) as 1 | 2 | 3];
          const marks = rows.reduce((s, r) => s + r.marks, 0);
          return (
            <div key={t.label} className="rounded-2xl border p-4" style={{ borderColor: "var(--harrow-line)", background: t.bg, borderTop: `4px solid ${t.color}` }}>
              <div className="flex items-center gap-2">
                <span className="inline-block h-3 w-3 rounded-full" style={{ background: t.color }} />
                <b style={{ color: "var(--harrow-navy)" }}>{t.label}</b>
              </div>
              <div className="mt-1 text-[11.5px] font-semibold" style={{ color: t.color }}>{t.sub}</div>
              <p className="mt-1.5 text-[12.5px]" style={{ color: "var(--harrow-muted)" }}>{t.desc}</p>
              <div className="mt-2 text-[12.5px] font-bold" style={{ color: "var(--harrow-navy)" }}>
                {rows.length} 节 · {marks.toLocaleString()} 分
                <span className="ml-1 font-normal" style={{ color: "var(--harrow-muted)" }}>
                  （占已知考分 {totalMarks ? Math.round((marks / totalMarks) * 100) : 0}%）
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="note mb-5">
        <b>Method 方法：</b>已知分值按节合计（1,113 题中已标注分值者），按累计占比分三档；缺失分值未计入，排名仅供参考。绿 = 最先攻 · 琥珀 = 次优先 · 红 = 先最后收尾。
        <span className="zh">（Tier 1 约占 45% 已知考分——先拿下它们。）</span>
      </div>

      {/* 微/宏观分栏 top 得分引擎 */}
      {[
        { name: "Part 1 · Microeconomics 微观", rows: part(micro, 6), color: "var(--harrow-blue)" },
        { name: "Part 2 · Macroeconomics 宏观", rows: part(macro, 6), color: "var(--harrow-wine)" },
      ].map((col) => (
        <section key={col.name} className="mb-5">
          <div className="mb-2 flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-sm" style={{ background: col.color }} />
            <b className="text-[15px]">{col.name} · Top score generators</b>
          </div>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {col.rows.map((r) => (
              <Link key={r.section} href={`/#${r.section}`} className="card no-underline"
                style={{ color: "var(--harrow-navy)", padding: "12px 14px" }}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold">{r.section} · {r.topic.split(";")[0]}</span>
                  <span className="chip" style={{ background: "#fff" }}>{r.questions} 题 · {r.marks} 分</span>
                </div>
                <div className="mt-1 text-[12px]" style={{ color: "var(--harrow-muted)" }}>
                  占已知考分 {(r.share * 100).toFixed(1)}% · 年份标注 {r.withYear}/{r.questions} · 去复习 →
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}

      {/* 全部章节 */}
      <section>
        <div className="mb-2 flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-sm" style={{ background: "var(--harrow-navy)" }} />
          <b className="text-[15px]">All sections 全部章节</b>
        </div>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {tiers.map((r) => {
            const t = TIER[r.tier];
            return (
              <Link key={r.section} href={`/#${r.section}`} className="card no-underline"
                style={{ color: "var(--harrow-navy)", borderLeft: `4px solid ${t.color}`, padding: "12px 14px" }}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold">{r.section} · {r.topic.split(";")[0]}</span>
                  <span className="chip" style={{ background: "#fff" }}>{r.questions} 题 · {r.marks} 分</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
