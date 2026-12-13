"use client";

import { useEffect, useMemo, useState } from "react";
import type { QuestionBank } from "@/lib/loadData";
import { Zh } from "@/components/Zh";

function qtype(q: QuestionBank["questions"][0]): "MCQ" | "SAQ" {
  const x = q.stem + " " + q.parts.map((p) => p.text).join(" ");
  const opts = ["A", "B", "C", "D"].filter((o) => new RegExp(`[\\n\\s]${o}[\\s\\-–—]`).test(" " + x));
  return opts.length >= 4 ? "MCQ" : "SAQ";
}

export default function PapersClient({ banks }: { banks: QuestionBank[] }) {
  const [topic, setTopic] = useState("");
  const [unit, setUnit] = useState("");
  const [type, setType] = useState("");
  const [kw, setKw] = useState("");

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("topic");
    if (p && banks.some((b) => b.que_pdf.replace(/\.pdf$/, "") === p)) setTopic(p);
    // 兼容 content related_questions 的 slug 命名
    if (p && !banks.some((b) => b.que_pdf.replace(/\.pdf$/, "") === p)) {
      const match = banks.find((b) => b.que_pdf.replace(/\.pdf$/, "").replace(/[.-]/g, "") === p.replace(/[.-]/g, ""));
      if (match) setTopic(match.que_pdf.replace(/\.pdf$/, ""));
    }
  }, [banks]);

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

  return (
    <div className="mx-auto max-w-[1020px] px-4 py-6">
      <h1 className="text-2xl font-bold">按章节练 · 真题题库总库</h1>
      <p className="mt-1 text-sm" style={{ color: "var(--harrow-muted)" }}>
        44 个主题册（对应考纲 4 单元）· 题目 + 年份标号 + 分值
        <Zh>（按老师要求不含参考答案）</Zh>
      </p>
      <div className="mt-3">
        <span className="chip">共 {total} 题</span>
        <span className="chip yr">{withYear} 题带年份标号</span>
        <span className="chip" style={{ background: "var(--harrow-wine)", color: "#fff", borderColor: "var(--harrow-wine)" }}>⚠ 仅供在线浏览 · 禁止下载/转载</span>
      </div>
      <div className="note">
        💡 年份标号 = 题目数据情境年份（如 2016–2017）；题册汇编自旧考纲卷，无官方考季标签，未出现的标「年份未标」。本页不含参考答案。
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <select className="rounded-md border px-2 py-1.5 text-[13px]" style={{ borderColor: "var(--harrow-line)" }} value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="">全部主题（按节）</option>
          {banks.map((b) => (
            <option key={b.que_pdf} value={b.que_pdf.replace(/\.pdf$/, "")}>
              {b.section} · {b.topic}（{b.count}题）
            </option>
          ))}
        </select>
        <select className="rounded-md border px-2 py-1.5 text-[13px]" style={{ borderColor: "var(--harrow-line)" }} value={unit} onChange={(e) => setUnit(e.target.value)}>
          <option value="">全部单元</option>
          <option>Unit 1</option><option>Unit 2</option><option>Unit 3</option><option>Unit 4</option>
        </select>
        <select className="rounded-md border px-2 py-1.5 text-[13px]" style={{ borderColor: "var(--harrow-line)" }} value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">全部题型</option>
          <option value="MCQ">选择题为主</option>
          <option value="SAQ">简答为主</option>
        </select>
        <input
          className="min-w-[170px] flex-1 rounded-md border px-2 py-1.5 text-[13px]"
          style={{ borderColor: "var(--harrow-line)" }}
          placeholder="🔍 搜索题干关键词"
          value={kw}
          onChange={(e) => setKw(e.target.value)}
        />
      </div>

      {filtered.map(({ bank, q }, i) => (
        <div key={`${bank.que_pdf}-${q.question_no}-${i}`} className="card mb-3">
          <div className="mb-1.5 flex flex-wrap justify-between gap-2">
            <span className="text-sm font-bold" style={{ color: "var(--harrow-wine)" }}>
              Q{q.question_no}{q.paper_section && q.paper_section !== "?" ? ` · Section ${q.paper_section}` : ""}
            </span>
            <span>
              <span className="chip">{bank.section}</span>
              <span className="chip">{qtype(q)}</span>
              <span className="chip">{q.marks_total ?? "?"} 分</span>
              {q.year_label ? <span className="chip yr">📅 {q.year_label}</span> : <span className="chip">年份未标</span>}
            </span>
          </div>
          <div className="text-sm whitespace-pre-line">{q.stem}</div>
          {(q.parts.length ? q.parts : [{ letter: "", text: "", marks: null }]).map((p, j) => (
            <div key={j} className="mt-2.5 rounded-lg border p-3" style={{ borderColor: "var(--harrow-line)", background: "#faf7ef" }}>
              <div className="text-[13px] font-semibold">
                {p.letter ? `(${p.letter}) ` : ""}
                <span className="chip">{p.marks != null ? `${p.marks} 分` : "分值待核"}</span>
              </div>
              <div className="mt-1 text-sm whitespace-pre-line">{p.text || q.stem}</div>
            </div>
          ))}
        </div>
      ))}
      <div className="py-3 text-center text-xs" style={{ color: "var(--harrow-muted)" }}>— 显示 {filtered.length} 题 —</div>
    </div>
  );
}
