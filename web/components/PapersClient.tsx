"use client";

import { useEffect, useMemo, useState } from "react";
import type { QuestionBank } from "@/lib/loadData";
import { Zh } from "@/components/Zh";

const PAGE = 60;

function qtype(q: QuestionBank["questions"][0]): "MCQ" | "SAQ" {
  const x = q.stem + " " + q.parts.map((p) => p.text).join(" ");
  const opts = ["A", "B", "C", "D"].filter((o) => new RegExp(`[\\n\\s]${o}[\\s\\-–—]`).test(" " + x));
  return opts.length >= 4 ? "MCQ" : "SAQ";
}

/** 用户向文字呈现：MCQ 选项拆行；表格数据按行呈现 */
function fmt(text: string): string {
  if (!text) return "";
  const opts = ["A", "B", "C", "D"].filter((o) => new RegExp(`[\\n]${o}[\\s\\-–—]|[\\n]${o}\\.`).test("\n" + text));
  if (opts.length >= 4) {
    const parts = text.split(/(?=[A-D](?:[.\s\-–—]))/g).map((s) => s.trim()).filter(Boolean);
    return parts.join("\n");
  }
  return text;
}

export default function PapersClient({ banks }: { banks: QuestionBank[] }) {
  const [topic, setTopic] = useState("");
  const [unit, setUnit] = useState("");
  const [type, setType] = useState("");
  const [kw, setKw] = useState("");
  const [shown, setShown] = useState(PAGE);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("topic");
    if (!p) return;
    const norm = (x: string) => x.toLowerCase().replace(/\.pdf$/, "").replace(/[^a-z0-9]/g, "");
    const match = banks.find((b) => norm(b.que_pdf) === norm(p));
    if (match) setTopic(match.que_pdf.replace(/\.pdf$/, ""));
  }, [banks]);

  useEffect(() => {
    setShown(PAGE); // 筛选变化时重置分页
  }, [topic, unit, type, kw]);

  const filtered = useMemo(() => {
    const out: { bank: QuestionBank; q: QuestionBank["questions"][0] }[] = [];
    for (const b of banks) {
      if (topic && b.que_pdf.replace(/\.pdf$/, "") !== topic) continue;
      if (unit && b.section.split(".")[0] !== unit.slice(-1)) continue;
      for (const q of b.questions) {
        if (type && qtype(q) !== type) continue;
        if (kw && !(q.stem + " " + q.parts.map((p) => p.text).join(" ")).toLowerCase().includes(kw.toLowerCase())) continue;
        out.push({ bank: b, q });
      }
    }
    return out;
  }, [banks, topic, unit, type, kw]);

  const total = banks.reduce((s, b) => s + b.count, 0);
  const withYear = banks.reduce((s, b) => s + b.questions.filter((q) => q.year_label).length, 0);
  const visible = filtered.slice(0, shown);

  return (
    <div className="container-x py-8">
      <section className="fade-in">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold">按章节练 · 真题题库总库</h1>
            <p className="mt-1.5 text-sm" style={{ color: "var(--harrow-muted)" }}>
              44 个主题册（对应考纲 4 单元）· 题目 + 年份标号 + 分值
              <Zh>（按老师要求不含参考答案）</Zh>
            </p>
          </div>
          <div>
            <span className="chip navy">共 {total} 题</span>
            <span className="chip yr">📅 {withYear} 题带年份标号</span>
            <span className="chip wine">⚠ 仅供在线浏览 · 禁止下载</span>
          </div>
        </div>
        <div className="note">
          💡 年份标号 = 题目数据情境年份（如 2016–2017）；题册汇编自旧考纲卷，无官方考季标签，未出现的标「年份未标」。
          <span className="zh">本页不含参考答案。</span>
        </div>
      </section>

      {/* 筛选栏 */}
      <div className="sticky top-[66px] z-40 -mx-1 mb-5 mt-3 flex flex-wrap gap-2 rounded-2xl border p-2.5"
        style={{ borderColor: "var(--harrow-line)", background: "rgba(253,251,245,.95)", backdropFilter: "blur(8px)", boxShadow: "var(--shadow-sm)" }}>
        <select className="max-w-full min-w-0 rounded-lg border bg-white px-2.5 py-2 text-[13px]" style={{ borderColor: "var(--harrow-line)" }}
          value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="">全部主题（按节）</option>
          {banks.map((b) => (
            <option key={b.que_pdf} value={b.que_pdf.replace(/\.pdf$/, "")}>
              {b.section} · {b.topic}（{b.count}题）
            </option>
          ))}
        </select>
        <select className="max-w-full min-w-0 rounded-lg border bg-white px-2.5 py-2 text-[13px]" style={{ borderColor: "var(--harrow-line)" }}
          value={unit} onChange={(e) => setUnit(e.target.value)}>
          <option value="">全部单元</option>
          <option>Unit 1</option><option>Unit 2</option><option>Unit 3</option><option>Unit 4</option>
        </select>
        <select className="max-w-full min-w-0 rounded-lg border bg-white px-2.5 py-2 text-[13px]" style={{ borderColor: "var(--harrow-line)" }}
          value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">全部题型</option>
          <option value="MCQ">选择题为主</option>
          <option value="SAQ">简答为主</option>
        </select>
        <input
          className="min-w-0 flex-1 basis-[180px] rounded-lg border bg-white px-3 py-2 text-[13px] outline-none"
          style={{ borderColor: "var(--harrow-line)" }}
          placeholder="🔍 搜索题干关键词"
          value={kw}
          onChange={(e) => setKw(e.target.value)}
        />
      </div>

      {visible.map(({ bank, q }, i) => {
        const t = qtype(q);
        return (
          <div key={`${bank.que_pdf}-${q.question_no}-${i}`} className="card mb-3 fade-in" style={{ borderLeft: `4px solid ${t === "MCQ" ? "var(--harrow-blue)" : "var(--harrow-green)"}` }}>
            <div className="mb-1.5 flex flex-wrap justify-between gap-2">
              <span className="text-[15px] font-bold" style={{ color: "var(--harrow-wine)" }}>
                Q{q.question_no}{q.paper_section && q.paper_section !== "?" ? ` · Section ${q.paper_section}` : ""}
              </span>
              <span>
                <span className="chip">{bank.section} · {bank.topic}</span>
                <span className={"chip " + (t === "MCQ" ? "blue" : "green")}>{t === "MCQ" ? "选择题 MCQ" : "简答 SAQ"}</span>
                <span className="chip navy">{q.marks_total ?? "?"} 分</span>
                {q.year_label ? <span className="chip yr">📅 {q.year_label}</span> : <span className="chip">年份未标</span>}
              </span>
            </div>
            <div className="break-words text-sm whitespace-pre-line">{fmt(q.stem) || <span className="italic" style={{ color: "var(--harrow-muted)" }}>（本题含图表 · 文字部分未提取）</span>}</div>
            {(q.parts.length ? q.parts : [{ letter: "", text: "", marks: null }]).map((p, j) => (
              <div key={j} className="mt-2.5 rounded-xl border p-3" style={{ borderColor: "var(--harrow-line)", background: "#faf7ef" }}>
                <div className="text-[13px] font-semibold">
                  {p.letter ? `(${p.letter}) ` : ""}
                  <span className="chip yr">{p.marks != null ? `${p.marks} 分` : "分值待核"}</span>
                </div>
                <div className="mt-1 break-words text-sm whitespace-pre-line">{fmt(p.text || q.stem)}</div>
              </div>
            ))}
          </div>
        );
      })}

      <div className="py-4 text-center">
        {shown < filtered.length ? (
          <button className="btn navy" onClick={() => setShown(shown + PAGE)}>
            ⬇ 加载更多（已显示 {shown} / {filtered.length} 题）
          </button>
        ) : (
          <span className="text-xs" style={{ color: "var(--harrow-muted)" }}>— 已显示全部 {filtered.length} 题 —</span>
        )}
      </div>
    </div>
  );
}
