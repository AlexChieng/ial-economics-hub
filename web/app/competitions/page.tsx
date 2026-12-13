import Link from "next/link";
import { loadCompetitions } from "@/lib/loadData";
import { Zh } from "@/components/Zh";

const ICONS: Record<string, string> = {
  ieo: "🌏", nec: "🇺🇸", "john-locke": "✍️", marshall: "🎓", "res-yey": "🏛️", "lse-essay": "🇬🇧", hieec: "🎯",
};

function secLink(sec: string) {
  return (
    <Link key={sec} className="chip green" href={`/booklet/#${sec}`}>
      📖 {sec}
    </Link>
  );
}

export default function CompetitionsPage() {
  const d = loadCompetitions();
  return (
    <div className="container-x py-8">
      <section className="fade-in">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold">🏆 经济学比赛更新</h1>
            <p className="mt-1.5 text-sm" style={{ color: "var(--harrow-muted)" }}>
              每项赛事：适合年级 / 报名时间 / 赛制 / 备赛路径（自动关联复习章节与真题库）。
            </p>
          </div>
          <div>
            <span className="chip navy">{d.competitions.length} 项赛事</span>
            <span className="chip yr">🎯 备赛路径联动复习手册</span>
            <span className="chip wine">赛季前人工复核更新</span>
          </div>
        </div>
      </section>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {d.competitions.map((c: any, i: number) => (
          <div key={i} className="card fade-in relative overflow-hidden">
            <span className="absolute inset-x-0 top-0 h-1.5" style={{ background: "linear-gradient(90deg, var(--harrow-wine), var(--harrow-gold))" }} />
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl"
                style={{ background: "color-mix(in srgb, var(--harrow-gold) 14%, white)" }}>
                {ICONS[c.id] || "🏆"}
              </span>
              <div>
                <h3 className="text-base font-bold leading-tight">
                  {c.name.zh} <span className="text-[12.5px] font-medium" style={{ color: "var(--harrow-muted)" }}>{c.name.en}</span>
                </h3>
                <div className="mt-1 text-xs font-semibold" style={{ color: "var(--harrow-wine)" }}>
                  👥 {c.level} &nbsp;|&nbsp; 📅 {c.cycle}
                </div>
              </div>
            </div>
            <p className="mt-3 text-[13px]" style={{ color: "var(--harrow-muted)" }}>
              <b style={{ color: "var(--harrow-navy)" }}>赛制：</b>{c.format.zh} <Zh>{c.format.en}</Zh>
            </p>
            <p className="mt-1 text-[13px]" style={{ color: "var(--harrow-muted)" }}>{c.target_students}</p>
            <div className="mt-3 rounded-xl px-3.5 py-2.5 text-xs" style={{ background: "linear-gradient(90deg,#f6f1e5,#faf6ec)" }}>
              <b style={{ color: "var(--harrow-gold)" }}>🎯 备赛路径：</b>
              {c.prep_path.map((p: any, j: number) => (
                <div key={j} className="mt-1">
                  • {p.step}{" "}
                  {(p.sections || []).map((s: string) => secLink(s))}
                </div>
              ))}
            </div>
            <div className="mt-2.5 text-xs">
              {c.links.map((l: any, j: number) => (
                <a key={j} href={l.url} target="_blank" rel="noreferrer" className="font-semibold" style={{ marginRight: 12 }}>
                  {l.label} →
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
