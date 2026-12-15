import Link from "next/link";
import { loadStrategies } from "@/lib/loadData";
import { Zh } from "@/components/Zh";
import PageHero from "@/components/PageHero";

const TIER = {
  1: { label: "Tier 1 · Score engines", sub: "Green · do first", color: "var(--harrow-green)", bg: "var(--tint-green)", desc: "Top 50% of known marks — start here" },
  2: { label: "Tier 2 · High yield", sub: "Amber · next", color: "var(--harrow-gold)", bg: "var(--tint-gold)", desc: "Cumulative 50–80% — consolidate next" },
  3: { label: "Tier 3 · Solid base", sub: "Red · last", color: "var(--harrow-wine)", bg: "var(--tint-wine)", desc: "The rest — final gap-filling before the exam" },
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
          <span key="s"><b>{tiers.length}</b> sections</span>,
          <span key="q"><b>{totalQuestions}</b> questions</span>,
          <span key="m"><b>{totalMarks.toLocaleString()}</b> known marks</span>,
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
                <b style={{ color: "var(--ink)" }}>{t.label}</b>
              </div>
              <div className="mt-1 text-[11.5px] font-semibold" style={{ color: t.color }}>{t.sub}</div>
              <p className="mt-1.5 text-[12.5px]" style={{ color: "var(--harrow-muted)" }}>{t.desc}</p>
              <div className="mt-2 text-[12.5px] font-bold" style={{ color: "var(--ink)" }}>
                {rows.length} sections · {marks.toLocaleString()} marks
                <span className="ml-1 font-normal" style={{ color: "var(--harrow-muted)" }}>
                  ({totalMarks ? Math.round((marks / totalMarks) * 100) : 0}% of known marks)
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="note mb-5">
        <b>Method:</b> known marks per section are summed (of the 1,129 questions, those with marks) and split by cumulative share into three tiers; missing marks are excluded, so rankings are indicative. Green = do first · Amber = next · Red = last.
        <Zh>Tier 1 carries about 45% of known marks — take those first.</Zh>
      </div>

      {/* 微/宏观分栏 top 得分引擎 */}
      {[
        { key: "micro", name: <>Part 1 · Microeconomics <Zh>微观</Zh></>, rows: part(micro, 6), color: "var(--harrow-blue)" },
        { key: "macro", name: <>Part 2 · Macroeconomics <Zh>宏观</Zh></>, rows: part(macro, 6), color: "var(--harrow-wine)" },
      ].map((col) => (
        <section key={col.key} className="mb-5">
          <div className="mb-2 flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-sm" style={{ background: col.color }} />
            <b className="text-[15px]">{col.name} · Top score generators</b>
          </div>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {col.rows.map((r) => (
              <Link key={r.section} href={`/#${r.section}`} className="card no-underline"
                style={{ color: "var(--ink)", padding: "12px 14px" }}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold">{r.section} · {r.topic.split(";")[0]}</span>
                  <span className="chip" style={{ background: "var(--surface)" }}>{r.questions} q · {r.marks} marks</span>
                </div>
                <div className="mt-1 text-[12px]" style={{ color: "var(--harrow-muted)" }}>
                  {(r.share * 100).toFixed(1)}% of known marks · year-tagged {r.withYear}/{r.questions} · review →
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
          <b className="text-[15px]">All sections <Zh>全部章节</Zh></b>
        </div>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {tiers.map((r) => {
            const t = TIER[r.tier];
            return (
              <Link key={r.section} href={`/#${r.section}`} className="card no-underline"
                style={{ color: "var(--ink)", borderLeft: `4px solid ${t.color}`, padding: "12px 14px" }}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold">{r.section} · {r.topic.split(";")[0]}</span>
                  <span className="chip" style={{ background: "var(--surface)" }}>{r.questions} q · {r.marks} marks</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
