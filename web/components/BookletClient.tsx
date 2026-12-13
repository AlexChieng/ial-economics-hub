"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SectionContent } from "@/lib/loadData";
import { Zh } from "@/components/Zh";
import Diagram from "@/components/Diagram";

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

function SectionView({ s }: { s: SectionContent }) {
  return (
    <div className="card" id={`sec-${s.id}`}>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="chip navy">📄 Paper: {s.paper_code} · {s.section_no}</span>
        <span className="chip yr">IAL 考纲锚定</span>
      </div>
      <h2 className="mt-2 text-2xl font-bold">
        {s.section_no} · {s.title.en} <Zh>{s.title.zh}</Zh>
      </h2>

      <div className="blk">
        <h4>⚡ 最短理解路径 <span className="tag">Shortest way</span></h4>
        <div className="shortway">
          <b>EN:</b> {s.shortest_way.en}
          <Zh><br /><b>中文：</b>{s.shortest_way.zh}</Zh>
        </div>
      </div>

      <div className="blk">
        <h4>✅ 考纲清单 <span className="tag">Specification checklist · 一点不漏</span></h4>
        <div className="chk">
          <ul>
            {s.spec_checklist.map((c, i) => (
              <li key={i}>{c.ref} {c.en} <Zh>{c.zh}</Zh></li>
            ))}
          </ul>
        </div>
      </div>

      <div className="blk">
        <h4>📖 概念精讲 <span className="tag">Concepts</span></h4>
        {s.concepts.map((c, i) => (
          <div key={i} className="my-3.5">
            <h5 className="text-[15px]" style={{ color: "var(--harrow-wine)" }}>
              {c.title.en} <Zh>{c.title.zh}</Zh>{" "}
              <span className="chip yr" style={{ fontSize: 10.5 }}>概念理解 · {c.ref}</span>
            </h5>
            <p className="text-sm"><b>EN:</b> {c.body_en}</p>
            {c.body_zh && (
              <div className="zh mt-1.5 rounded-lg border-l-2 bg-[#faf7ef] px-3 py-1.5 text-[13px]"
                style={{ borderColor: "var(--harrow-gold)" }}>
                <b style={{ color: "var(--harrow-gold)" }}>中文要点：</b>
                {c.body_zh.split("。").filter(Boolean).map((s, k) => (
                  <div key={k}>· {s}</div>
                ))}
              </div>
            )}
            {c.hook && <span className="hook">🧠 记忆钩子 Memory hook: {c.hook}</span>}
          </div>
        ))}
      </div>

      <div className="blk">
        <h4>📊 关键表格 <span className="tag">Key tables</span></h4>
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
          <h4>📈 互动图示 <span className="tag">Interactive diagram</span></h4>
          <Diagram spec={s.diagram} />
        </div>
      )}

      <div className="blk">
        <h4>🔗 知识联系 <span className="tag">Connections</span></h4>
        <ul className="text-[13px]">
          {s.connections.map((c, i) => (
            <li key={i} className="my-1">{c.en} <Zh>{c.zh}</Zh></li>
          ))}
        </ul>
      </div>

      <div className="blk">
        <h4>🔤 核心术语 <span className="tag">Key terms EN ↔ 中文</span></h4>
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
        <h4>🎯 Exam corner 考题链接 <span className="tag">先做再看答案</span></h4>
        <div className="chk mb-3">
          <b>IAL 分值规则 Mark tiers：</b>
          <span className="chip navy">1 分 MCQ</span>
          <span className="chip blue">4 分 SAQ</span>
          <span className="chip green">8 分 Analyse</span>
          <span className="chip gold">20 分 Essay（KAA + Evaluation，等级制）</span>
        </div>
        {s.exam_corner.map((e, i) => (
          <div key={i} className="exam">
            <div className="eh">🎯 {e.tier}</div>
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
        <h4>⚡ 快问快答 <span className="tag">Quick-fire recall</span></h4>
        {s.quick_fire.map((q, i) => (
          <QuickFire key={i} q={q} />
        ))}
      </div>

      <div className="blk">
        <h4>📚 本节真题 <span className="tag">Related questions</span></h4>
        <div className="text-[13px]">
          {s.related_questions.map((r, i) => {
            const slug = r.split("/").pop()?.replace(/\.json$/, "");
            return (
              <span key={i}>
                <Link href={`/papers/?topic=${slug}`}>🎯 {slug} →</Link>{" "}
              </span>
            );
          })}
        </div>
      </div>

      <div className="mt-6 border-t pt-4 text-center text-xs" style={{ borderColor: "var(--harrow-line)", color: "var(--harrow-muted)" }}>
        All 23 specification sections · bilingual EN+中文 · progress saved on this device
        <br /><span className="zh">全考纲 23 节 · 中英双语 · 进度保存在本机</span>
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
  const loaded = useRef(false);

  useEffect(() => {
    setProg(JSON.parse(localStorage.getItem("ialBookProg") || "[]"));
    const h = window.location.hash.replace("#", "");
    if (h && sections.some((s) => s.id === h)) {
      setActive(h);
      scrollToContent(h);
    }
    loaded.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    localStorage.setItem("ialBookProg", JSON.stringify(prog));
  }, [prog]);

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

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[280px_1fr]">
        <aside className="card sticky top-[70px] self-start" style={{ maxHeight: "calc(100vh - 90px)", overflow: "auto" }}>
          <h3 className="text-sm tracking-wide" style={{ color: "var(--harrow-gold)" }}>CONTENTS 目录</h3>
          <input
            className="my-2 w-full rounded-md border px-2 py-1 text-xs"
            style={{ borderColor: "var(--harrow-line)" }}
            placeholder="🔍 搜索章节/知识点"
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
                  onClick={(e) => { e.preventDefault(); setActive(s.id); scrollToContent(s.id); }}
                >
                  {s.section_no} {s.title.en} <Zh>{s.title.zh}</Zh>
                  {prog.includes(s.id) && <span style={{ color: "var(--harrow-green)" }}> ✓</span>}
                </a>
              ))}
            </div>
          )})}
          <div className="mt-3 border-t pt-2 text-xs" style={{ borderColor: "var(--harrow-line)", color: "var(--harrow-muted)" }}>
            Revision progress 复习进度<br />
            <b style={{ color: "var(--harrow-green)" }}>{prog.length}</b> / {sections.length} 节
            <button className="btn" style={{ marginTop: 6 }} onClick={() => setProg([])}>Reset 重置</button>
          </div>
        </aside>

        <div>
          {activeSec && (
            <>
              <div className="mb-3 flex items-center justify-between">
                <button className="btn ghost" onClick={() => mark(activeSec.id)}>
                  {prog.includes(activeSec.id) ? "已复习 ✓ Revised" : "标记已复习 Mark as revised"}
                </button>
                <span className="text-xs" style={{ color: "var(--harrow-muted)" }}>
                  {sections.indexOf(activeSec) + 1} / {sections.length} 节
                </span>
              </div>
              <SectionView s={activeSec} />
            </>
          )}
        </div>
    </div>
  );
}
