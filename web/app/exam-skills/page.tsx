import Link from "next/link";
import { Zh } from "@/components/Zh";
import PageHero from "@/components/PageHero";
import ExamSamplesClient from "@/components/ExamSamplesClient";
import { loadAnswerBank } from "@/lib/loadData";
import { Clock, FileText, Percent } from "lucide-react";

const AO = [
  { code: "AO1", desc: "Knowledge — definitions, diagrams, terms", zh: "知识——定义、图示、术语", ias: "27.5%", ia2: "18.8%", ial: "23.1%", c: "#2b5f8a" },
  { code: "AO2", desc: "Application — use data and context", zh: "应用——使用材料数据与情境", ias: "30%", ia2: "22.5%", ial: "26.3%", c: "#2e7d4f" },
  { code: "AO3", desc: "Analysis — cause-effect chains, diagrams", zh: "分析——因果链条、图示", ias: "22.5%", ia2: "28.8%", ial: "25.6%", c: "#b4893c" },
  { code: "AO4", desc: "Evaluation — balanced judgement with conclusion", zh: "评估——有结论的全面判断", ias: "20%", ia2: "30%", ial: "25%", c: "#7d2333" },
];

const COMMANDS = [
  { word: "Define / State", marks: "1–2 marks", need: "One precise term or one point — no development.", zh: "一个准确术语或一个要点，无需展开。" },
  { word: "Calculate", marks: "2–4 marks", need: "Show formula, workings and the interpretation (elastic vs inelastic, etc.).", zh: "写出公式、计算过程与解读（如富有/缺乏弹性）。" },
  { word: "Explain", marks: "4 marks", need: "One point + mechanism, or two points with a chain — cause → development → effect.", zh: "一个要点充分展开，或两个要点各配因果链。" },
  { word: "Analyse", marks: "8 marks", need: "Two linked chains, each with application to the extract — causes, effects, who is affected.", zh: "两条完整因果链，各结合材料应用。" },
  { word: "Assess", marks: "14 marks", need: "Both sides plus a judgement — magnitude, time period, who/which context matters.", zh: "正反两面 + 判断：幅度、时间、具体情境。" },
  { word: "Discuss", marks: "20 marks", need: "Balanced analysis with evaluation throughout, ending in a justified conclusion.", zh: "全面分析 + 贯穿评估，最后必须写出有理有据的结论。" },
];

const PAPERS = [
  { unit: "Unit 1 · Markets in Action", code: "WEC11", section: "Section A 6 × 1-mark MCQ · Section B short answers · Section C/D data-response & essays" },
  { unit: "Unit 2 · Macroeconomic Performance and Policy", code: "WEC12", section: "Section A 6 × 1-mark MCQ · Section B data response · Section C/D essays" },
  { unit: "Unit 3 · Business Behaviour", code: "WEC13", section: "Section A 6 × 1-mark MCQ · Section B data response · Section C/D essays" },
  { unit: "Unit 4 · Developments in the Global Economy", code: "WEC14", section: "Section A 6 × 1-mark MCQ · Section B data response · Section C/D essays" },
];

export default function ExamSkillsPage() {
  const answers = loadAnswerBank();
  return (
    <div className="container-x py-6">
      <PageHero
        eyebrow="PEARSON EDEXCEL IAL ECONOMICS · HOW MARKS ARE EARNED"
        title="Exam Skills"
        zh="考试技法"
        desc={
          <>
            How marks are earned in IAL Economics — paper structure, assessment objectives and command-word technique.{" "}
            <Zh>分数是怎么给的、怎么稳稳拿到——试卷结构、考核目标与命令词技法。</Zh>
          </>
        }
        stats={[
          <span key="u"><b>4</b> units</span>,
          <span key="m"><b>80</b> marks/paper</span>,
          <span key="t"><b>1h 45m</b>/paper</span>,
        ]}
      />

      {/* 试卷卡 */}
      <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-2">
        {PAPERS.map((p) => (
          <div key={p.code} className="rounded-2xl border bg-white p-4" style={{ borderColor: "var(--harrow-line)" }}>
            <div className="flex items-center justify-between gap-2">
              <b style={{ color: "var(--ink)" }}>{p.unit}</b>
              <span className="chip navy">{p.code}</span>
            </div>
            <div className="mt-2 flex items-center gap-3 text-[12px]" style={{ color: "var(--harrow-muted)" }}>
              <span className="flex items-center gap-1"><Clock size={13} /> 1h 45m</span>
              <span className="flex items-center gap-1"><FileText size={13} /> 80 marks</span>
            </div>
            <p className="mt-2 text-[12.5px]" style={{ color: "var(--harrow-muted)" }}>{p.section}</p>
          </div>
        ))}
      </div>

      {/* 按分值档的 micro / macro 样题 + 模型答案 */}
      <div className="mb-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">Try a question <Zh>样题</Zh> · by mark tier</h2>
          <Link href="/answers/" className="text-[13px] font-semibold">Browse all model answers <Zh>全部参考答案</Zh> →</Link>
        </div>
        <ExamSamplesClient items={answers} />
      </div>

      {/* AO 卡片 */}
      <div className="mb-5">
        <h2 className="mb-2 text-lg font-bold">Assessment objectives <Zh>考核目标</Zh> — where marks hide</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {AO.map((a) => (
            <div key={a.code} className="rounded-2xl border bg-white p-4" style={{ borderColor: "var(--harrow-line)", borderTop: `4px solid ${a.c}` }}>
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg text-[13px] font-bold" style={{ background: a.c, color: "#fff" }}>
                  <Percent size={13} />
                </span>
                <b>{a.code}</b>
              </div>
              <p className="mt-2 text-[12.5px]" style={{ color: "var(--ink)" }}>{a.desc} <span className="zh">（{a.zh}）</span></p>
              <div className="mt-2 flex gap-1.5 text-[11.5px]" style={{ color: "var(--harrow-muted)" }}>
                <span className="chip">IAS {a.ias}</span>
                <span className="chip">IA2 {a.ia2}</span>
                <span className="chip navy">IAL {a.ial}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="note mt-3">
          💡 AO2 + AO3 = over half the marks — <b>you must use the data in the extract</b>; definitions alone will not earn top marks.
          <Zh>AO2+AO3 合计超过五成——务必结合材料数据作答。</Zh>
        </div>
      </div>

      {/* 命令词 */}
      <div>
        <h2 className="mb-2 text-lg font-bold">Command words <Zh>命令词 · 答题结构</Zh></h2>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {COMMANDS.map((c) => (
            <div key={c.word} className="rounded-xl border bg-white px-3 py-2.5" style={{ borderColor: "var(--harrow-line)" }}>
              <div className="flex flex-wrap items-center gap-2 text-[13.5px]">
                <b style={{ color: "var(--harrow-wine)" }}>{c.word}</b>
                <span className="chip navy">{c.marks}</span>
              </div>
              <p className="mt-1 text-[13px]" style={{ color: "var(--harrow-muted)" }}>{c.need} <span className="zh">{c.zh}</span></p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[13px]" style={{ color: "var(--harrow-muted)" }}>
          Every section's Exam corner has a matching sample question and model answer →
          <Link href="/"> Back to the booklet</Link> · <Link href="/papers/"> Open the question bank</Link>
        </p>
      </div>
    </div>
  );
}
