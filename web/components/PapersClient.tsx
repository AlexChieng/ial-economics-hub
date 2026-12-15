"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { QuestionBank } from "@/lib/loadData";
import { Zh } from "@/components/Zh";
import { CheckCircle2, Circle, Lightbulb, BarChart3 } from "lucide-react";

const PAGE = 60;

type Q = QuestionBank["questions"][0];

function qtype(q: Q): "MCQ" | "SAQ" {
  if (q.paper_section === "A") return "MCQ"; // Section A 即选择题
  const x = q.stem + " " + q.parts.map((p) => p.text).join(" ");
  const opts = ["A", "B", "C", "D"].filter((o) => new RegExp(`[\\n\\s]${o}[\\s\\-–—]`).test(" " + x));
  return opts.length >= 4 ? "MCQ" : "SAQ";
}

/** 题干以半个单词结尾（PDF 抽取被表格行截断）→ 追加省略号，避免误以为完整 */
function stemText(text: string): string {
  const t = fmt(text);
  if (!t) return t;
  const last = t.trim().split(/\s+/).pop() || "";
  if (/[a-z]{3,}$/.test(last) && !/[.?!)]$/.test(t.trim())) return t + " …";
  return t;
}

/** 用户向文字呈现：MCQ 选项拆行 */
function fmt(text: string): string {
  if (!text) return "";
  const opts = ["A", "B", "C", "D"].filter((o) => new RegExp(`[\\n]${o}[\\s\\-–—]|[\\n]${o}\\.`).test("\n" + text));
  if (opts.length >= 4) {
    return text.split(/(?=[A-D](?:[.\s\-–—]))/g).map((s) => s.trim()).filter(Boolean).join("\n");
  }
  return text;
}

const TIER_COLOR: Record<number, string> = { 1: "var(--harrow-green)", 2: "var(--harrow-gold)", 3: "var(--harrow-wine)" };
const TIER_LABEL: Record<number, string> = { 1: "T1 first", 2: "T2 next", 3: "T3 last" };

export default function PapersClient({ banks }: { banks: QuestionBank[] }) {
  const [topic, setTopic] = useState("");
  const [unit, setUnit] = useState("");
  const [type, setType] = useState("");
  const [kw, setKw] = useState("");
  const [tier, setTier] = useState(0);
  const [onlyTodo, setOnlyTodo] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const mapRef = useRef<HTMLDetailsElement>(null);
  const [attempted, setAttempted] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setAttempted(JSON.parse(localStorage.getItem("ialAttempted") || "{}"));
    const p = new URLSearchParams(window.location.search).get("topic");
    if (!p) return;
    const norm = (x: string) => x.toLowerCase().replace(/\.pdf$/, "").replace(/[^a-z0-9]/g, "");
    const match = banks.find((b) => norm(b.que_pdf) === norm(p));
    if (match) {
      setTopic(match.que_pdf.replace(/\.pdf$/, ""));
      setTimeout(() => document.getElementById("qlist")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    }
  }, [banks]);

  useEffect(() => {
    setShown(PAGE);
  }, [topic, unit, type, kw, tier, onlyTodo]);

  const keyOf = (b: QuestionBank, q: Q) => `${b.que_pdf.replace(/\.pdf$/, "")}:${q.paper_section}:${q.question_no}`;

  // 每个主题册: 已知分值/题数/Tier
  const topics = useMemo(() => {
    const rows = banks.map((b) => {
      const marks = b.questions.reduce((s, q) => s + (q.marks_total || 0), 0);
      const done = b.questions.filter((q) => attempted[keyOf(b, q)]).length;
      return { bank: b, marks, done };
    });
    const sorted = [...rows].sort((a, b) => b.marks - a.marks);
    const totalMarks = sorted.reduce((s, r) => s + r.marks, 0) || 1;
    let cum = 0;
    const tierOf = new Map<string, number>();
    for (const r of sorted) {
      cum += r.marks;
      const share = cum / totalMarks;
      tierOf.set(r.bank.que_pdf, share <= 0.5 ? 1 : share <= 0.8 ? 2 : 3);
    }
    return rows.map((r) => ({ ...r, tier: tierOf.get(r.bank.que_pdf) || 3 }));
  }, [banks, attempted]);

  const toggleAttempt = (b: QuestionBank, q: Q) => {
    const k = keyOf(b, q);
    const next = { ...attempted, [k]: !attempted[k] };
    setAttempted(next);
    localStorage.setItem("ialAttempted", JSON.stringify(next));
  };

  const tierOf = (b: QuestionBank) => topics.find((t) => t.bank.que_pdf === b.que_pdf)?.tier || 3;

  const filtered = useMemo(() => {
    const out: { bank: QuestionBank; q: Q }[] = [];
    for (const b of banks) {
      if (topic && b.que_pdf.replace(/\.pdf$/, "") !== topic) continue;
      if (unit && b.section.split(".")[0] !== unit.slice(-1)) continue;
      if (tier && tierOf(b) !== tier) continue;
      for (const q of b.questions) {
        if (type && qtype(q) !== type) continue;
        if (onlyTodo && attempted[keyOf(b, q)]) continue;
        if (kw && !(q.stem + " " + q.parts.map((p) => p.text).join(" ")).toLowerCase().includes(kw.toLowerCase())) continue;
        out.push({ bank: b, q });
      }
    }
    return out;
  }, [banks, topic, unit, type, kw, tier, onlyTodo, attempted]);

  const visible = filtered.slice(0, shown);
  const totalDone = Object.values(attempted).filter(Boolean).length;
  const hasFilter = !!(topic || unit || type || tier || onlyTodo || kw);
  const clearFilters = () => { setTopic(""); setUnit(""); setType(""); setTier(0); setOnlyTodo(false); setKw(""); setShown(PAGE); };

  return (
    <div className="container-x py-7">
      {/* 主题地图 */}
      <details ref={mapRef} className="mb-3 rounded-2xl border px-4 py-2.5" style={{ borderColor: "var(--harrow-line)", background: "var(--surface)" }}>
        <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 py-0.5 text-[13px] font-semibold" style={{ color: "var(--ink)" }}>
          <span className="flex items-center gap-1.5">
            <BarChart3 size={15} style={{ color: "var(--harrow-gold)" }} /> Topic map <Zh>主题地图</Zh> · browse all 44 books, ranked by past marks
          </span>
          <span className="text-[11.5px] font-normal" style={{ color: "var(--harrow-muted)" }}>
            ● green do first · amber next · red last · 1 mark MCQ · 4 marks SAQ · 8–14 data · 20 essay
          </span>
        </summary>
        <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map(({ bank, marks, done, tier }) => {
            const slug = bank.que_pdf.replace(/\.pdf$/, "");
            const active = topic === slug;
            return (
              <button
                key={bank.que_pdf}
                onClick={() => {
                  setTopic(active ? "" : slug);
                  setShown(PAGE);
                  if (mapRef.current) mapRef.current.open = false;
                  setTimeout(() => document.getElementById("qlist")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
                }}
                className="flex items-center gap-2 border-b py-1.5 text-left"
                style={{
                  borderColor: "var(--harrow-line)",
                  background: active ? "var(--tint-gold)" : "transparent",
                  borderRadius: active ? 8 : 0,
                  paddingLeft: 6,
                  paddingRight: 6,
                }}
                title={`${TIER_LABEL[tier]} · ${bank.section} · ${bank.topic}`}
              >
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: TIER_COLOR[tier] }} />
                <span className="min-w-0 flex-1 truncate text-[12.5px] font-semibold" style={{ color: "var(--ink)" }}>
                  {bank.section} · {bank.topic}
                </span>
                <span className="shrink-0 text-[11px] tabular-nums" style={{ color: "var(--harrow-muted)" }}>
                  {bank.count}q · {marks}m
                </span>
                {done > 0 && <span className="shrink-0 text-[10.5px]" style={{ color: "var(--harrow-green)" }}>{done}/{bank.count}</span>}
              </button>
            );
          })}
        </div>
      </details>

      {/* 筛选栏 */}
      <div id="qlist" className="sticky top-[60px] z-40 mb-3 flex flex-wrap items-center gap-2 px-1 py-2"
        style={{ background: "var(--header-bg)", backdropFilter: "blur(8px)", scrollMarginTop: 80 }}>
        <select className="max-w-full min-w-0 rounded-lg border bg-white px-2.5 py-2 text-[13px]" style={{ borderColor: "var(--harrow-line)" }}
          value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="">All topics ({banks.length})</option>
          {banks.map((b) => (
            <option key={b.que_pdf} value={b.que_pdf.replace(/\.pdf$/, "")}>{b.section} · {b.topic} ({b.count})</option>
          ))}
        </select>
        <select className="max-w-full min-w-0 rounded-lg border bg-white px-2.5 py-2 text-[13px]" style={{ borderColor: "var(--harrow-line)" }}
          value={unit} onChange={(e) => setUnit(e.target.value)}>
          <option value="">All units</option>
          <option>Unit 1</option><option>Unit 2</option><option>Unit 3</option><option>Unit 4</option>
        </select>
        <select className="max-w-full min-w-0 rounded-lg border bg-white px-2.5 py-2 text-[13px]" style={{ borderColor: "var(--harrow-line)" }}
          value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All types</option>
          <option value="MCQ">MCQ</option>
          <option value="SAQ">SAQ / long answer</option>
        </select>
        <select className="max-w-full min-w-0 rounded-lg border bg-white px-2.5 py-2 text-[13px]" style={{ borderColor: "var(--harrow-line)" }}
          value={tier} onChange={(e) => setTier(Number(e.target.value))}>
          <option value={0}>All tiers</option>
          <option value={1}>T1 first</option><option value={2}>T2 next</option><option value={3}>T3 last</option>
        </select>
        <button
          className={"rounded-lg border px-3 py-2 text-[13px] " + (onlyTodo ? "font-bold" : "")}
          style={onlyTodo ? { borderColor: "var(--harrow-green)", background: "var(--tint-green)", color: "var(--harrow-green)" } : { borderColor: "var(--harrow-line)", background: "var(--surface)" }}
          onClick={() => setOnlyTodo((v) => !v)}
        >
          To do only
        </button>
        <input
          className="min-w-0 flex-1 basis-[180px] rounded-lg border bg-white px-3 py-2 text-[13px] outline-none"
          style={{ borderColor: "var(--harrow-line)" }}
          placeholder="Search question text"
          value={kw}
          onChange={(e) => setKw(e.target.value)}
        />
        <span className="inline-flex items-center px-1 text-[12px]" style={{ color: "var(--harrow-muted)" }}>
          {filtered.length} questions · {totalDone} done
        </span>
        {hasFilter && (
          <button onClick={clearFilters} className="rounded-lg border px-2.5 py-1.5 text-[12px] font-semibold"
            style={{ borderColor: "var(--harrow-line)", color: "var(--harrow-wine)", background: "var(--surface)" }}>
            Clear ×
          </button>
        )}
      </div>

      {/* 题目列表 */}
      {visible.map(({ bank, q }, i) => {
        const t = qtype(q);
        const done = !!attempted[keyOf(bank, q)];
        const realParts = q.parts.filter((p) => p.text && p.text.trim() && p.text.trim() !== q.stem.trim());
        return (
          <div key={`${bank.que_pdf}-${q.question_no}-${i}`} className="card mb-3 fade-in"
            style={{ borderLeft: `4px solid ${t === "MCQ" ? "var(--harrow-blue)" : "var(--harrow-green)"}` }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[12px]" style={{ color: "var(--harrow-muted)" }}>
                <b className="text-[14.5px]" style={{ color: "var(--ink)" }}>Q{q.question_no}</b>
                {q.paper_section && q.paper_section !== "?" && <span>Section {q.paper_section}</span>}
                <span>· {t === "MCQ" ? "MCQ" : "SAQ / long answer"} · {q.marks_total ?? "—"} {q.marks_total === 1 ? "mark" : "marks"} · {q.year_label ? `data year ${q.year_label}` : "year n/a"}</span>
              </div>
              <span className="max-w-[280px] truncate text-[11.5px]" style={{ color: "var(--harrow-muted)" }} title={bank.topic}>
                {bank.section} · {bank.topic}
              </span>
            </div>
            <div className="break-words text-sm whitespace-pre-line">{stemText(q.stem) || <span className="italic" style={{ color: "var(--harrow-muted)" }}>(stem not captured · source is a diagram/extract question)</span>}</div>
            {realParts.map((p, j) => (
              <div key={j} className="mt-2 border-l-2 pl-3" style={{ borderColor: "var(--harrow-line)" }}>
                <div className="text-[12.5px] font-semibold">
                  {p.letter ? `(${p.letter}) ` : ""}
                  <span style={{ color: "var(--harrow-muted)" }}>{p.marks != null ? `${p.marks} ${p.marks === 1 ? "mark" : "marks"}` : "marks n/a"}</span>
                </div>
                <div className="mt-0.5 break-words text-sm whitespace-pre-line">{fmt(p.text)}</div>
              </div>
            ))}
            <div className="mt-2.5 flex items-center justify-between gap-2 border-t pt-2.5" style={{ borderColor: "var(--harrow-line)" }}>
              <span className="flex items-center gap-1.5 text-[12px]" style={{ color: "var(--harrow-muted)" }}>
                <Lightbulb size={13} style={{ color: "var(--harrow-gold)" }} />
                Answers not published — check the booklet
              </span>
              <button className="flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12.5px] font-semibold"
                style={done ? { borderColor: "var(--harrow-green)", background: "var(--tint-green)", color: "var(--harrow-green)" } : { borderColor: "var(--harrow-line)", background: "var(--surface)", color: "var(--harrow-muted)" }}
                onClick={() => toggleAttempt(bank, q)}>
                {done ? <CheckCircle2 size={14} /> : <Circle size={14} />}
                {done ? "Done ✓" : "Mark done"}
              </button>
            </div>
          </div>
        );
      })}

      <div className="py-4 text-center">
        {shown < filtered.length ? (
          <button className="btn navy" onClick={() => setShown(shown + PAGE)}>
            Load more (showing {shown} / {filtered.length})
          </button>
        ) : (
          <span className="text-xs" style={{ color: "var(--harrow-muted)" }}>
            {filtered.length ? `— all ${filtered.length} questions shown —` : "No matching questions — try different filters"}
          </span>
        )}
      </div>
    </div>
  );
}
