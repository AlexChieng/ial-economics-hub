"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SectionContent } from "@/lib/loadData";
import { Zh } from "@/components/Zh";
import Diagram from "@/components/Diagram";
import {
  BookMarked, BookOpen, CheckSquare, ListChecks, Zap, Table2, LineChart,
  Link2, Languages, Target, Flame, ChevronRight, Check, Search, RotateCcw, BookOpenText,
} from "lucide-react";

type Unit = { no: string; code: string; en: string; zh: string; secs: SectionContent[] };

function Reveal({ children, label = "展开满分答案" }: { children: React.ReactNode; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="btn" onClick={() => setOpen(!open)} style={{ marginTop: 8 }}>
        {open ? "收起答案" : label}
      </button>
      {open && children}
    </>
  );
}

function Checklist({ s }: { s: SectionContent }) {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const loaded = useRef(false);
  useEffect(() => {
    const o: Record<string, boolean> = {};
    s.spec_checklist.forEach((_, i) => {
      o[String(i)] = localStorage.getItem(`ialChk|${s.id}|${i}`) === "1";
    });
    setDone(o);
    loaded.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.id]);
  const n = s.spec_checklist.filter((_, i) => done[i]).length;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[11.5px] font-semibold" style={{ color: "var(--harrow-green)" }}>
          {n}/{s.spec_checklist.length} checked
        </span>
        {n === s.spec_checklist.length && <span className="text-[11.5px]">✓ 本节清单完成</span>}
      </div>
      <ul className="space-y-1">
        {s.spec_checklist.map((c, i) => (
          <li key={i}>
            <label className="flex cursor-pointer items-start gap-2 rounded-lg px-1.5 py-1 text-[13px] leading-snug transition-colors hover:bg-[#fdf9ee]"
              style={{ color: done[i] ? "var(--harrow-muted)" : "var(--harrow-navy)" }}>
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#2e7d4f]"
                checked={!!done[i]}
                onChange={(e) => {
                  const v = e.target.checked;
                  setDone((d) => ({ ...d, [i]: v }));
                  localStorage.setItem(`ialChk|${s.id}|${i}`, v ? "1" : "0");
                }}
              />
              <span>
                <b style={{ color: "var(--harrow-gold)" }}>{c.ref}</b> {c.en} <Zh>{c.zh}</Zh>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SectionHero({ s, reviewed, onMark }: { s: SectionContent; reviewed: boolean; onMark: () => void }) {
  return (
    <div
      className="rounded-3xl px-6 py-5 md:px-7"
      style={{
        background: "linear-gradient(120deg, #14283a 0%, #1c4b73 55%, #2b5f8a 100%)",
        color: "#fff",
        boxShadow: "var(--shadow-md)",
      }}
    >
      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
        <span className="rounded-full px-2.5 py-0.5" style={{ background: "rgba(255,255,255,0.14)" }}>
          {s.section_no}
        </span>
        <span className="rounded-full px-2.5 py-0.5" style={{ background: "rgba(255,255,255,0.14)" }}>
          {s.paper_code}
        </span>
        <span className="rounded-full px-2.5 py-0.5" style={{ background: "rgba(244,230,194,0.9)", color: "#6b4d15" }}>
          IAL 考纲锚定
        </span>
      </div>
      <div className="mt-2.5 flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-xl font-extrabold leading-tight md:text-2xl">
          {s.section_no} · {s.title.en} <Zh><span className="text-[0.72em] font-bold" style={{ color: "#f0d9a3" }}>{s.title.zh}</span></Zh>
        </h2>
        <button
          className="rounded-full border px-4 py-1.5 text-[13px] font-bold transition-colors"
          style={reviewed
            ? { background: "var(--harrow-green)", borderColor: "var(--harrow-green)", color: "#fff" }
            : { background: "rgba(255,255,255,0.1)", borderColor: "rgba(255,255,255,0.35)", color: "#fff" }}
          onClick={onMark}
        >
          {reviewed ? "已复习 ✓" : "标记已复习 Mark as revised"}
        </button>
      </div>
      <div className="mt-3 rounded-2xl p-3.5" style={{ background: "rgba(255,255,255,0.09)" }}>
        <div className="flex items-start gap-2">
          <Zap size={16} style={{ color: "#f0d9a3", marginTop: 2, flexShrink: 0 }} />
          <p className="text-[13.5px] leading-relaxed" style={{ color: "rgba(255,255,255,0.95)" }}>
            <b style={{ color: "#f0d9a3" }}>Shortest way 最短理解路径：</b>{" "}
            {s.shortest_way.en}
            <Zh><br /><span className="text-[12.5px]" style={{ color: "rgba(255,255,255,0.75)" }}>{s.shortest_way.zh}</span></Zh>
          </p>
        </div>
      </div>
    </div>
  );
}

function SectionView({ s, reviewed, onMark, onNext, nextLabel }: {
  s: SectionContent;
  reviewed: boolean;
  onMark: () => void;
  onNext?: () => void;
  nextLabel?: string;
}) {
  return (
    <div>
      <SectionHero s={s} reviewed={reviewed} onMark={onMark} />

      <div className="card mt-4" id={`sec-${s.id}`}>
        <div className="blk">
          <h4 className="flex items-center gap-1.5"><ListChecks size={15} style={{ color: "var(--harrow-green)" }} /> 考纲清单 <span className="tag">Specification checklist · 一点不漏</span></h4>
          <div className="chk"><Checklist s={s} /></div>
        </div>

        <div className="blk">
          <h4 className="flex items-center gap-1.5"><BookOpen size={15} style={{ color: "var(--harrow-wine)" }} /> 概念精讲 <span className="tag">Concepts</span></h4>
          {s.concepts.map((c, i) => (
            <div key={i} className="my-3.5">
              <h5 className="text-[15px]" style={{ color: "var(--harrow-wine)" }}>
                {c.title.en} <Zh>{c.title.zh}</Zh>{" "}
                <span className="chip yr" style={{ fontSize: 10.5 }}>概念理解 · {c.ref}</span>
              </h5>
              <p className="text-sm">{c.body_en}</p>
              {c.body_zh && (
                <div className="zh mt-1.5 rounded-lg border-l-2 bg-[#faf7ef] px-3 py-1.5 text-[13px]"
                  style={{ borderColor: "var(--harrow-gold)" }}>
                  <b style={{ color: "var(--harrow-gold)" }}>中文要点：</b>
                  {c.body_zh.split("。").filter(Boolean).map((s, k) => (
                    <div key={k}>· {s}</div>
                  ))}
                </div>
              )}
              {c.hook && <span className="hook"><Flame size={13} style={{ display: "inline", verticalAlign: "-2px" }} /> 记忆钩子 Memory hook: {c.hook}</span>}
            </div>
          ))}
        </div>

        <div className="blk">
          <h4 className="flex items-center gap-1.5"><Table2 size={15} style={{ color: "var(--harrow-blue)" }} /> 关键表格 <span className="tag">Key tables</span></h4>
          {s.key_tables.map((t, i) => (
            <div key={i} className="mb-4">
              <h5 className="text-sm font-bold">{t.title.en} <Zh>{t.title.zh}</Zh></h5>
              <table className="kt">
                <thead><tr>{t.headers.map((h, j) => <th key={j}>{h}</th>)}</tr></thead>
                <tbody>
                  {t.rows.map((r, j) => (
                    <tr key={j}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>

        {s.diagram && (
          <div className="blk">
            <h4 className="flex items-center gap-1.5"><LineChart size={15} style={{ color: "var(--harrow-gold)" }} /> 互动图示 <span className="tag">Interactive diagram</span></h4>
            <Diagram spec={s.diagram} />
          </div>
        )}

        <div className="blk">
          <h4 className="flex items-center gap-1.5"><Link2 size={15} style={{ color: "var(--harrow-muted)" }} /> 知识联系 <span className="tag">Connections</span></h4>
          <ul className="text-[13px]">
            {s.connections.map((c, i) => (
              <li key={i} className="my-1">{c.en} <Zh>{c.zh}</Zh></li>
            ))}
          </ul>
        </div>

        <div className="blk">
          <h4 className="flex items-center gap-1.5"><Languages size={15} style={{ color: "var(--harrow-blue)" }} /> 核心术语 <span className="tag">Key terms EN ↔ 中文</span></h4>
          <table className="kt">
            <thead><tr><th>术语 Term</th><th>定义 Definition</th></tr></thead>
            <tbody>
              {s.key_terms.map((t, i) => (
                <tr key={i}>
                  <td>{t.en}</td>
                  <td>{t.def_en} <Zh>{t.def_zh}</Zh></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="blk">
          <h4 className="flex items-center gap-1.5"><Target size={15} style={{ color: "var(--harrow-wine)" }} /> Exam corner 考题链接 <span className="tag">先做再看答案</span></h4>
          <div className="chk mb-3">
            <b>IAL 分值规则 Mark tiers：</b>
            <span className="chip navy">1 分 MCQ</span>
            <span className="chip blue">4 分 SAQ</span>
            <span className="chip green">8 分 Analyse</span>
            <span className="chip gold">20 分 Essay（KAA + Evaluation，等级制）</span>
          </div>
          {s.exam_corner.map((e, i) => (
            <div key={i} className="exam">
              <div className="eh">{e.tier}</div>
              <div className="eb">
                <b>EN:</b> {e.question.en}
                <Zh><div><b>中文：</b>{e.question.zh}</div></Zh>
                <Reveal>
                  <div className="ans">
                    <b>EN:</b> {e.answer.en}
                    {e.answer.zh && (
                      <div className="zh mt-1.5">
                        <b style={{ color: "var(--harrow-gold)" }}>{e.answer.zh.startsWith("答题思路") ? "" : "答题思路："}</b>
                        {e.answer.zh}
                      </div>
                    )}
                  </div>
                </Reveal>
              </div>
            </div>
          ))}
        </div>

        <div className="blk">
          <h4 className="flex items-center gap-1.5"><Flame size={15} style={{ color: "var(--harrow-gold)" }} /> 快问快答 <span className="tag">Quick-fire recall</span></h4>
          {s.quick_fire.map((q, i) => (
            <QuickFire key={i} q={q} />
          ))}
        </div>

        <div className="blk">
          <h4 className="flex items-center gap-1.5"><BookMarked size={15} style={{ color: "var(--harrow-green)" }} /> 本节真题 <span className="tag">Related questions</span></h4>
          <div className="text-[13px]">
            {s.related_questions.map((r, i) => {
              const slug = r.split("/").pop()?.replace(/\.json$/, "");
              return (
                <span key={i}>
                  <Link href={`/papers/?topic=${slug}`}>{slug} →</Link>{" "}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-xs" style={{ color: "var(--harrow-muted)" }}>
          <BookOpenText size={13} style={{ display: "inline", verticalAlign: "-2px" }} /> All 23 specification sections · bilingual · progress saved on this device
        </span>
        {onNext && (
          <button className="btn navy" onClick={onNext}>
            下一节 {nextLabel} <ChevronRight size={15} />
          </button>
        )}
      </div>
    </div>
  );
}

function QuickFire({ q }: { q: SectionContent["quick_fire"][0] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="qf" onClick={() => setOpen(!open)}>
      <div className="flex items-center justify-between gap-2">
        <span>{q.q_en} <Zh>{q.q_zh}</Zh></span>
        <span className="text-[11px] font-semibold" style={{ color: "var(--harrow-gold)" }}>
          {open ? "▲ 收起" : "点击显示答案 Tap to reveal"}
        </span>
      </div>
      {open && <div className="qa">{q.a_en} <Zh>{q.a_zh}</Zh></div>}
    </div>
  );
}

export default function BookletClient({ units }: { units: Unit[] }) {
  const sections = useMemo(() => units.flatMap((u) => u.secs), [units]);
  const [prog, setProg] = useState<string[]>([]);
  const [kw, setKw] = useState("");
  const [active, setActive] = useState<string>(sections[0]?.id || "");
  const [tocOpen, setTocOpen] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    setProg(JSON.parse(localStorage.getItem("ialBookProg") || "[]"));
    const h = window.location.hash.replace("#", "");
    const saved = localStorage.getItem("ialActiveSec") || "";
    if (h && sections.some((s) => s.id === h)) {
      setActive(h);
      scrollToContent(h);
    } else if (saved && sections.some((s) => s.id === saved)) {
      setActive(saved);
    }
    loaded.current = true;
    const onHash = () => {
      const hh = window.location.hash.replace("#", "");
      if (hh && sections.some((s) => s.id === hh)) {
        setActive(hh);
        scrollToContent(hh);
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    localStorage.setItem("ialBookProg", JSON.stringify(prog));
  }, [prog]);

  useEffect(() => {
    if (active) localStorage.setItem("ialActiveSec", active);
  }, [active]);

  const scrollToContent = (id: string) => {
    setTimeout(() => {
      const el = document.getElementById(`sec-${id}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const mark = (id: string) => {
    setProg((p) => {
      const next = p.includes(id) ? p.filter((x) => x !== id) : [...p, id];
      window.dispatchEvent(new CustomEvent("ialProgress", { detail: next.length }));
      return next;
    });
  };

  const filtered = sections.filter((s) =>
    `${s.section_no} ${s.title.en} ${s.title.zh}`.toLowerCase().includes(kw.toLowerCase())
  );
  const activeSec = sections.find((s) => s.id === active) || sections[0];
  const activeIdx = sections.indexOf(activeSec);
  const nextSec = sections[activeIdx + 1];

  return (
    <div>
      {/* 移动端目录开关 */}
      <button className="btn ghost mb-3 lg:hidden" onClick={() => setTocOpen((v) => !v)}>
        {tocOpen ? "收起目录" : "目录 Contents"} · {prog.length}/{sections.length}
      </button>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[280px_1fr]">
        <aside className={"card sticky top-[74px] self-start " + (tocOpen ? "" : "hidden lg:block")}
          style={{ maxHeight: "calc(100vh - 96px)", overflow: "auto" }}>
          <div className="mb-2 rounded-xl border px-3 py-2 text-xs" style={{ borderColor: "var(--harrow-line)", background: "#fdf9ee", color: "var(--harrow-muted)" }}>
            <div className="flex items-center justify-between">
              <b>Revision progress 复习进度</b>
              <b style={{ color: "var(--harrow-green)" }}>{prog.length} / {sections.length}</b>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full" style={{ background: "#efe8d8" }}>
              <div className="h-full rounded-full" style={{ width: `${(prog.length / Math.max(1, sections.length)) * 100}%`, background: "var(--harrow-green)" }} />
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <button className="btn ghost" style={{ padding: "3px 10px", fontSize: 12 }} onClick={() => setProg([])}>
                <RotateCcw size={12} /> Reset 重置
              </button>
              <Link href="/progress/" style={{ fontSize: 12, fontWeight: 600 }}>总览 →</Link>
            </div>
          </div>
          <h3 className="flex items-center gap-1.5 text-sm tracking-wide" style={{ color: "var(--harrow-gold)" }}>
            <BookMarked size={15} /> CONTENTS 目录
          </h3>
          <input
            className="my-2 w-full rounded-md border px-2 py-1.5 text-xs"
            style={{ borderColor: "var(--harrow-line)" }}
            placeholder="搜索章节 / 知识点"
            value={kw}
            onChange={(e) => setKw(e.target.value)}
          />
          {units.map((u) => {
            const unitDone = u.secs.filter((s) => prog.includes(s.id)).length;
            return (
              <div key={u.no}>
                <div className="mt-2.5 flex items-center justify-between text-sm font-bold">
                  <span>
                    {u.no} · {u.en} <Zh>{u.zh}</Zh>{" "}
                    <span className="text-[11px] font-normal" style={{ color: "var(--harrow-gold)" }}>{u.code}</span>
                  </span>
                  <span className="text-[11px] font-semibold" style={{ color: "var(--harrow-green)" }}>{unitDone}/{u.secs.length}</span>
                </div>
                {u.secs.filter((s) => filtered.includes(s)).map((s) => (
                  <a
                    key={s.id}
                    className={"sec-link" + (s.id === active ? " on" : "")}
                    href={`#${s.id}`}
                    onClick={(e) => { e.preventDefault(); setActive(s.id); scrollToContent(s.id); setTocOpen(false); }}
                  >
                    {s.section_no} {s.title.en} <Zh>{s.title.zh}</Zh>
                    {prog.includes(s.id) && <span style={{ color: "#8fd3a8" }}> ✓</span>}
                  </a>
                ))}
              </div>
            );
          })}

        </aside>

        <div className="min-w-0">
          {activeSec && (
            <SectionView
              s={activeSec}
              reviewed={prog.includes(activeSec.id)}
              onMark={() => mark(activeSec.id)}
              onNext={nextSec ? () => { setActive(nextSec.id); scrollToContent(nextSec.id); } : undefined}
              nextLabel={nextSec ? `${nextSec.section_no} ${nextSec.title.en}` : undefined}
            />
          )}
        </div>
      </div>
    </div>
  );
}
