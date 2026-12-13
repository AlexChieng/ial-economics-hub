import Link from "next/link";
import { loadStrategies } from "@/lib/loadData";
import { Zh } from "@/components/Zh";

const TIER = {
  1: { label: "Tier 1 · 得分引擎", sub: "Green · do first 最先攻", color: "var(--harrow-green)", bg: "#eef7f0" },
  2: { label: "Tier 2 · 高产出", sub: "Amber · next 次优先", color: "var(--harrow-gold)", bg: "#fdf3e3" },
  3: { label: "Tier 3 · 收尾", sub: "Red · last 最后收尾", color: "var(--harrow-wine)", bg: "#f9eef0" },
} as const;

export default function StrategiesPage() {
  const { totalMarks, totalQuestions, tiers } = loadStrategies();
  const tierCounts = [1, 2, 3].map((t) => tiers.filter((r) => r.tier === t));
  return (
    <div className="container-x py-6">
      <header className="mb-4 text-center">
        <h1 className="text-2xl font-extrabold md:text-3xl">
          Revision Strategies <Zh>· 复习策略</Zh>
        </h1>
        <p className="mx-auto mt-1 max-w-2xl text-sm" style={{ color: "var(--harrow-muted)" }}>
          A data-driven plan: topics ranked by how many marks they have actually carried in the question bank —
          revise in the order the marks are.{" "}
          <Zh>数据驱动方案：按真题实际考分给主题排序——按分数分布的顺序复习。</Zh>
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <span className="chip navy">{tiers.length} 节</span>
          <span className="chip green">{totalQuestions} 道真题</span>
          <span className="chip yr">{totalMarks.toLocaleString()} 分（已知分值合计）</span>
        </div>
      </header>

      <div className="note mx-auto max-w-3xl">
        💡 方法：统计题库中每一节题目已知分值的合计（1,113 题中已标注分值者），按累计占比划分三档：
        前 50% 为 Tier 1（最先攻），50–80% 为 Tier 2，其余 Tier 3。分值缺失的题目未计入，排名仅供参考。
        <Zh>标签颜色：绿 = 最先攻 · 琥珀 = 次优先 · 红 = 最后收尾。</Zh>
      </div>

      {tierCounts.map((rows, i) => {
        const t = TIER[(i + 1) as 1 | 2 | 3];
        const marks = rows.reduce((s, r) => s + r.marks, 0);
        return (
          <section key={t.label} className="mb-5">
            <div className="mb-2 flex items-center gap-2">
              <span className="inline-block h-3 w-3 rounded-full" style={{ background: t.color }} />
              <b className="text-base">{t.label}</b>
              <span className="text-xs" style={{ color: "var(--harrow-muted)" }}>
                {t.sub} · {rows.length} 节 · {marks.toLocaleString()} 分
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {rows.map((r) => (
                <Link key={r.section} href={`/#${r.section}`} className="card no-underline"
                  style={{ color: "var(--harrow-navy)", borderLeft: `4px solid ${t.color}`, background: t.bg, padding: "12px 14px" }}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold">{r.section} · {r.topic.split(";")[0]}</span>
                    <span className="chip" style={{ background: "#fff" }}>{r.questions} 题 · {r.marks} 分</span>
                  </div>
                  <div className="mt-1 text-[12px]" style={{ color: "var(--harrow-muted)" }}>
                    占已知考分 {(r.share * 100).toFixed(1)}% · 年份标注 {r.withYear}/{r.questions}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
