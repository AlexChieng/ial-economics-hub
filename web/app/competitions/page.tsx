import Link from "next/link";
import { loadCompetitions } from "@/lib/loadData";
import { Zh } from "@/components/Zh";

function secLink(sec: string) {
  return (
    <Link key={sec} className="chip" href={`/booklet/#${sec}`}>
      📖 {sec} 考点
    </Link>
  );
}

export default function CompetitionsPage() {
  const d = loadCompetitions();
  return (
    <div className="mx-auto max-w-[1020px] px-4 py-6">
      <h1 className="text-2xl font-bold">经济学比赛更新</h1>
      <p className="mt-1 text-sm" style={{ color: "var(--harrow-muted)" }}>
        每项赛事：适合年级 / 报名时间 / 赛制 / 备赛路径（自动关联复习章节与真题库）。
      </p>
      <div className="mt-3">
        <span className="chip">{d.competitions.length} 项赛事</span>
        <span className="chip yr">备赛路径联动复习手册</span>
        <span className="chip" style={{ background: "var(--harrow-wine)", color: "#fff", borderColor: "var(--harrow-wine)" }}>赛季前人工复核更新</span>
      </div>

      {d.competitions.map((c: any, i: number) => (
        <div key={i} className="card mb-3">
          <h4 className="text-base font-bold">
            {c.name.zh} <span className="text-[13px] font-normal">{c.name.en}</span>
          </h4>
          <div className="text-xs" style={{ color: "var(--harrow-wine)" }}>
            👥 {c.level} &nbsp;|&nbsp; 📅 {c.cycle}
          </div>
          <p className="my-1.5 text-[13px]" style={{ color: "var(--harrow-muted)" }}>
            {c.format.zh} <Zh>{c.format.en}</Zh>
          </p>
          <p className="text-[13px]" style={{ color: "var(--harrow-muted)" }}>{c.target_students}</p>
          <div className="mt-2 rounded-lg px-3 py-2 text-xs" style={{ background: "#f6f1e5" }}>
            <b style={{ color: "var(--harrow-gold)" }}>🎯 备赛路径：</b>
            {c.prep_path.map((p: any, j: number) => (
              <div key={j}>
                • {p.step}{" "}
                {(p.sections || []).map((s: string) => secLink(s))}
              </div>
            ))}
          </div>
          <div className="mt-1.5 text-xs">
            {c.links.map((l: any, j: number) => (
              <a key={j} href={l.url} target="_blank" rel="noreferrer" style={{ marginRight: 10 }}>
                {l.label} →
              </a>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
