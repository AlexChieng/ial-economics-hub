"use client";

import { useEffect, useMemo, useState } from "react";
import type { AnswerItem } from "@/lib/loadData";
import { Zh } from "@/components/Zh";
import Link from "next/link";
import { FileText, Search } from "lucide-react";

const SELF_KEY = "ialAnswerSelf";

export default function AnswersClient({ items }: { items: AnswerItem[] }) {
  const [sec, setSec] = useState("");
  const [marks, setMarks] = useState(0);
  const [kw, setKw] = useState("");
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [self, setSelf] = useState<Record<string, "got" | "missed">>({});

  useEffect(() => {
    try { setSelf(JSON.parse(localStorage.getItem(SELF_KEY) || "{}")); } catch {}
  }, []);

  const sections = useMemo(() => {
    const m = new Map<string, string>();
    items.forEach((it) => { if (!m.has(it.section)) m.set(it.section, it.title); });
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [items]);

  const markOptions = useMemo(() => [...new Set(items.map((i) => i.marks))].sort((a, b) => a - b), [items]);

  const filtered = useMemo(() => {
    return items.filter((it) => {
      if (sec && it.section !== sec) return false;
      if (marks && it.marks !== marks) return false;
      if (kw) {
        const k = kw.toLowerCase();
        if (!(it.q_en + " " + it.a_en + " " + it.q_zh + " " + it.a_zh).toLowerCase().includes(k)) return false;
      }
      return true;
    });
  }, [items, sec, marks, kw]);

  const checked = Object.keys(self).length;
  const got = Object.values(self).filter((v) => v === "got").length;
  const missed = Object.values(self).filter((v) => v === "missed").length;

  const mark = (id: string, v: "got" | "missed") => {
    setSelf((prev) => {
      const next = { ...prev, [id]: v };
      localStorage.setItem(SELF_KEY, JSON.stringify(next));
      return next;
    });
  };

  return (
    <div className="container-x py-6">
      {/* 自评汇总 */}
      <div className="card mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <b className="text-[15px]">Self-check 自评</b>
            <p className="mt-0.5 text-[12.5px]" style={{ color: "var(--harrow-muted)" }}>
              Mark <b>Got it</b> or <b>Missed</b> after revealing an answer — the weakest sections are highlighted on{" "}
              <Link href="/progress/" className="font-semibold">My Progress</Link>.
              <Zh> 看完答案后点「答对了 / 没答对」——弱项会显示在学习总览。</Zh>
            </p>
          </div>
          <div className="flex gap-2 text-[12.5px]">
            <span className="chip">Checked {checked}</span>
            <span className="chip green">Got {got}</span>
            <span className="chip wine">Missed {missed}</span>
          </div>
        </div>
      </div>

      {/* 筛选 */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select className="max-w-full rounded-lg border bg-white px-2.5 py-2 text-[13px]" style={{ borderColor: "var(--harrow-line)" }}
          value={sec} onChange={(e) => setSec(e.target.value)}>
          <option value="">All sections ({sections.length})</option>
          {sections.map(([no, title]) => (
            <option key={no} value={no}>{no} · {title}</option>
          ))}
        </select>
        <div className="flex flex-wrap gap-1.5">
          <button className={"rounded-full border px-3 py-1 text-[12.5px] font-semibold" + (marks === 0 ? " on" : "")}
            style={marks === 0 ? { background: "var(--harrow-navy)", color: "#fff", borderColor: "var(--harrow-navy)" } : { borderColor: "var(--harrow-line)", background: "var(--surface)" }}
            onClick={() => setMarks(0)}>All marks</button>
          {markOptions.map((m) => (
            <button key={m} className={"rounded-full border px-3 py-1 text-[12.5px] font-semibold" + (marks === m ? " on" : "")}
              style={marks === m ? { background: "var(--harrow-navy)", color: "#fff", borderColor: "var(--harrow-navy)" } : { borderColor: "var(--harrow-line)", background: "var(--surface)" }}
              onClick={() => setMarks(m)}>{m} mark{m > 1 ? "s" : ""}</button>
          ))}
        </div>
        <span className="flex min-w-[160px] flex-1 items-center gap-1.5 rounded-lg border bg-white px-2.5 py-1.5" style={{ borderColor: "var(--harrow-line)" }}>
          <Search size={14} style={{ color: "var(--harrow-muted)" }} />
          <input className="w-full border-0 bg-transparent text-[13px] outline-none" placeholder="Search Q / answer"
            value={kw} onChange={(e) => setKw(e.target.value)} />
        </span>
        <span className="text-[12px]" style={{ color: "var(--harrow-muted)" }}>{filtered.length} answers</span>
      </div>

      {/* 答案列表 */}
      {filtered.length === 0 && <div className="note">No matching answers — try different filters.</div>}
      {filtered.map((it) => {
        const isOpen = !!open[it.id];
        const s = self[it.id];
        return (
          <div key={it.id} className="card mb-3 fade-in">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13.5px] font-bold" style={{ color: "var(--ink)" }}>
                {it.section} · {it.title}
              </span>
              <span>
                <span className="chip">{it.tier}</span>
                <span className="chip navy">{it.marks} mark{it.marks > 1 ? "s" : ""}</span>
              </span>
            </div>
            <div className="text-sm">
              <b>Q:</b> {it.q_en}
              <Zh><div className="mt-1 text-[12.5px]" style={{ color: "var(--harrow-muted)" }}><b>题：</b>{it.q_zh}</div></Zh>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button className="btn ghost" onClick={() => setOpen((o) => ({ ...o, [it.id]: !o[it.id] }))}>
                {isOpen ? "Hide answer" : "Show answer"}
              </button>
              {isOpen && (
                <>
                  <button className="btn" disabled={s === "got"}
                    style={s === "got" ? {} : { background: "linear-gradient(135deg,#2e7d4f,#276b44)" }}
                    onClick={() => mark(it.id, "got")}>✓ Got it</button>
                  <button className="btn ghost" disabled={s === "missed"}
                    style={s === "missed" ? { borderColor: "var(--harrow-wine)", color: "var(--harrow-wine)", background: "var(--tint-wine)" } : { borderColor: "var(--harrow-wine)", color: "var(--harrow-wine)" }}
                    onClick={() => mark(it.id, "missed")}>✗ Missed</button>
                </>
              )}
              {s && <span className="text-[11.5px]" style={{ color: s === "got" ? "var(--harrow-green)" : "var(--harrow-wine)" }}>{s === "got" ? "✓ marked got it" : "✗ marked missed"}</span>}
            </div>
            {isOpen && (
              <div className="mt-2 rounded-xl border p-3.5 text-sm" style={{ borderColor: "var(--harrow-line)", background: "var(--surface-2)" }}>
                <b style={{ color: "var(--harrow-gold)" }}>Model answer</b>
                <div className="mt-1"><FileText size={13} style={{ display: "inline", verticalAlign: "-2px", color: "var(--harrow-muted)" }} /> {it.a_en}</div>
                {it.a_zh && (
                  <div className="zh mt-2 rounded-lg border-l-2 pl-3 text-[12.5px]" style={{ borderColor: "var(--harrow-gold)", color: "var(--harrow-muted)" }}>
                    {it.a_zh}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
