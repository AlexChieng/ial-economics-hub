import Link from "next/link";
import { loadCompetitions } from "@/lib/loadData";
import { Zh } from "@/components/Zh";
import PageHero from "@/components/PageHero";

const ICONS: Record<string, string> = {
  ieo: "🌏", nec: "🇺🇸", "john-locke": "✍️", marshall: "🎓", "res-yey": "🏛️", "lse-essay": "🇬🇧", hieec: "🎯",
};

function secLink(sec: string) {
  return (
    <Link key={sec} className="chip green" href={`/#${sec}`}>
      📖 {sec}
    </Link>
  );
}

export default function CompetitionsPage() {
  const d = loadCompetitions();
  return (
    <div className="container-x py-6">
      <PageHero
        eyebrow="ECONOMICS COMPETITIONS · PREP PATHS"
        title="Competition Centre"
        zh="竞赛中心"
        desc={
          <>
            Every major economics competition — age, entry dates, format and a prep path that links back to the booklet and question bank.{" "}
            <Zh>每项赛事：适合年级 / 报名时间 / 赛制 / 备赛路径（自动关联复习章节与真题库）。</Zh>
          </>
        }
        stats={[
          <span key="n"><b>{d.competitions.length}</b> competitions</span>,
          <span key="p">prep paths link to the booklet</span>,
        ]}
      />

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
                  {c.name.en} <Zh><span className="text-[12.5px] font-medium" style={{ color: "var(--harrow-muted)" }}>{c.name.zh}</span></Zh>
                </h3>
                <div className="mt-1 text-xs font-semibold" style={{ color: "var(--harrow-wine)" }}>
                  👥 {c.level_en || c.level} <Zh>{c.level}</Zh> &nbsp;|&nbsp; 📅 {c.cycle_en || c.cycle} <Zh>{c.cycle}</Zh>
                </div>
              </div>
            </div>
            <p className="mt-3 text-[13px]" style={{ color: "var(--harrow-muted)" }}>
              <b style={{ color: "var(--ink)" }}>Format:</b> {c.format.en} <Zh>{c.format.zh}</Zh>
            </p>
            <p className="mt-1 text-[13px]" style={{ color: "var(--harrow-muted)" }}>{c.target_en || c.target_students} <Zh>{c.target_students}</Zh></p>
            <div className="mt-3 rounded-xl px-3.5 py-2.5 text-xs" style={{ background: "linear-gradient(90deg,var(--surface-2),var(--surface-3))" }}>
              <b style={{ color: "var(--harrow-gold)" }}>🎯 Prep path<Zh> 备赛路径</Zh>:</b>
              {c.prep_path.map((p: any, j: number) => (
                <div key={j} className="mt-1">
                  • {p.step_en || p.step} <Zh>{p.step}</Zh>{" "}
                  {(p.sections || []).map((s: string) => secLink(s))}
                </div>
              ))}
            </div>
            <div className="mt-2.5 text-xs">
              {c.links.map((l: any, j: number) => (
                <a key={j} href={l.url} target="_blank" rel="noreferrer" className="font-semibold" style={{ marginRight: 12 }}>
                  {l.label_en || l.label} <Zh>{l.label}</Zh> →
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
