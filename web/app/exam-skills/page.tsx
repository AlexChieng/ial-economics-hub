import Link from "next/link";
import { Zh } from "@/components/Zh";

const AO = [
  { code: "AO1", desc: "Knowledge — definitions, diagrams, terms", zh: "知识——定义、图示、术语", ias: "27.5%", ia2: "18.8%", ial: "23.1%" },
  { code: "AO2", desc: "Application — use data and context", zh: "应用——使用材料数据与情境", ias: "30%", ia2: "22.5%", ial: "26.3%" },
  { code: "AO3", desc: "Analysis — cause-effect chains, diagrams", zh: "分析——因果链条、图示", ias: "22.5%", ia2: "28.8%", ial: "25.6%" },
  { code: "AO4", desc: "Evaluation — balanced judgement with conclusion", zh: "评估——有结论的全面判断", ias: "20%", ia2: "30%", ial: "25%" },
];

const COMMANDS = [
  { word: "Define / State", marks: "1–2 分", need: "One precise term or one point — no development.", zh: "一个准确术语或一个要点，无需展开。" },
  { word: "Calculate", marks: "2–4 分", need: "Show formula, workings and the interpretation (elastic vs inelastic, etc.).", zh: "写出公式、计算过程与解读（如富有/缺乏弹性）。" },
  { word: "Explain", marks: "4 分", need: "One point + mechanism, or two points with a chain — cause → development → effect.", zh: "一个要点充分展开，或两个要点各配因果链。" },
  { word: "Analyse", marks: "8 分", need: "Two linked chains, each with application to the extract — causes, effects, who is affected.", zh: "两条完整因果链，各结合材料应用。" },
  { word: "Assess", marks: "14 分", need: "Both sides plus a judgement — magnitude, time period, who/which context matters.", zh: "正反两面 + 判断：幅度、时间、具体情境。" },
  { word: "Discuss", marks: "20 分", need: "Balanced analysis with evaluation throughout, ending in a justified conclusion.", zh: "全面分析 + 贯穿评估，最后必须写出有理有据的结论。" },
];

const STRUCTURE = [
  { unit: "Section A", detail: "6 multiple-choice questions · 1 mark each", zh: "6 道选择题 · 每题 1 分" },
  { unit: "Section B", detail: "Short-answer questions · 4 marks each (IAS) / data response · 34 marks (IA2)", zh: "简答题 · 每题 4 分（IAS）/ 材料回应题 34 分（IA2）" },
  { unit: "Section C/D", detail: "One 20-mark data-response essay (IAS) / two 20-mark essays from three (IA2)", zh: "材料题 20 分（IAS）/ 三选二 20 分论文（IA2）" },
];

export default function ExamSkillsPage() {
  return (
    <div className="container-x py-6 max-w-4xl">
      <header className="mb-4 text-center">
        <h1 className="text-2xl font-extrabold md:text-3xl">🎯 Exam Skills <Zh>· 考试技法</Zh></h1>
        <p className="mt-1 text-sm" style={{ color: "var(--harrow-muted)" }}>
          How marks are earned in Pearson Edexcel IAL Economics — and how to guarantee yours.
          <Zh>分数是怎么给的、怎么稳稳拿到。</Zh>
        </p>
      </header>

      <section className="card mb-4">
        <h2 className="text-lg font-bold">📄 Paper structure 试卷结构</h2>
        <p className="mt-1 text-[13px]" style={{ color: "var(--harrow-muted)" }}>
          Four units · 80 marks each · 1h 45min — WEC11 (Unit 1) · WEC12 (Unit 2) · WEC13 (Unit 3) · WEC14 (Unit 4)
          <Zh>四个单元 · 每卷 80 分 · 1 小时 45 分</Zh>
        </p>
        <div className="mt-3 space-y-2">
          {STRUCTURE.map((s) => (
            <div key={s.unit} className="rounded-xl border px-3 py-2 text-[13px]" style={{ borderColor: "var(--harrow-line)", background: "#faf7ef" }}>
              <b>{s.unit}</b> — {s.detail} <span className="zh">（{s.zh}）</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card mb-4">
        <h2 className="text-lg font-bold">🎯 Assessment objectives 考核目标 — where marks hide</h2>
        <table className="kt mt-2">
          <thead>
            <tr><th>AO</th><th>What it rewards</th><th>IAS</th><th>IA2</th><th>IAL</th></tr>
          </thead>
          <tbody>
            {AO.map((a) => (
              <tr key={a.code}>
                <td><b>{a.code}</b></td>
                <td>{a.desc} <span className="zh">（{a.zh}）</span></td>
                <td>{a.ias}</td><td>{a.ia2}</td><td><b>{a.ial}</b></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="note mt-3">
          💡 AO2 + AO3 ≈ 一半以上的分数——**必须用材料里的数据**，只背定义拿不到高分。
          <Zh>AO2+AO3 合计超过五成——务必结合材料数据作答。</Zh>
        </p>
      </section>

      <section className="card">
        <h2 className="text-lg font-bold">✍️ Command words 命令词 → 答题结构</h2>
        <div className="mt-3 space-y-2">
          {COMMANDS.map((c) => (
            <div key={c.word} className="rounded-xl border px-3 py-2.5" style={{ borderColor: "var(--harrow-line)" }}>
              <div className="flex flex-wrap items-center gap-2 text-[13.5px]">
                <b style={{ color: "var(--harrow-wine)" }}>{c.word}</b>
                <span className="chip navy">{c.marks}</span>
              </div>
              <p className="mt-1 text-[13px]" style={{ color: "var(--harrow-muted)" }}>{c.need} <span className="zh">{c.zh}</span></p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[13px]" style={{ color: "var(--harrow-muted)" }}>
          每个知识点的 Exam corner 都有对应分值的样题与满分答案 →
          <Link href="/"> 回到复习手册练习</Link> · <Link href="/papers/"> 打开真题题库</Link>
        </p>
      </section>
    </div>
  );
}
