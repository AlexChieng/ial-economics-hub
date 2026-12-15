import fs from "fs";
import path from "path";

export interface SectionContent {
  id: string;
  unit: string;
  paper_code: string;
  section_no: string;
  title: { en: string; zh: string };
  shortest_way: { en: string; zh: string };
  spec_checklist: { ref: string; en: string; zh: string }[];
  concepts: { title: { en: string; zh: string }; ref: string; body_en: string; body_zh: string; hook?: string }[];
  key_tables: { title: { en: string; zh: string }; headers: string[]; rows: string[][] }[];
  diagram?: { type: string; states: string[]; caption: { en: string; zh: string } };
  connections: { en: string; zh: string }[];
  key_terms: { en: string; zh: string; def_en: string; def_zh: string }[];
  exam_corner: { tier: string; marks: number; question: { en: string; zh: string }; answer: { en: string; zh: string } }[];
  quick_fire: { q_en: string; q_zh: string; a_en: string; a_zh: string }[];
  related_questions: string[];
  status: string;
}

export interface QuestionBank {
  que_pdf: string;
  section: string;
  topic: string;
  count: number;
  questions: {
    question_no: number;
    paper_section: string;
    stem: string;
    parts: { letter: string; text: string; marks: number | null }[];
    marks_total: number | null;
    years: number[];
    year_label: string | null;
  }[];
}

const DATA = path.join(process.cwd(), "data");

function readJson<T>(p: string): T {
  return JSON.parse(fs.readFileSync(path.join(DATA, p), "utf-8"));
}

export function loadSections(): SectionContent[] {
  const dir = path.join(DATA, "content");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "schema.md");
  return files
    .map((f) => readJson<SectionContent>(path.join("content", f)))
    .sort((a, b) => a.section_no.localeCompare(b.section_no));
}

export function loadUnits(): { no: string; code: string; en: string; zh: string; secs: SectionContent[] }[] {
  const names: Record<string, { en: string; zh: string }> = {
    "Unit 1": { en: "Markets in Action", zh: "市场行为" },
    "Unit 2": { en: "Macroeconomic Performance and Policy", zh: "宏观经济表现与政策" },
    "Unit 3": { en: "Business Behaviour", zh: "企业行为" },
    "Unit 4": { en: "Developments in the Global Economy", zh: "全球经济动态" },
  };
  const map = new Map<string, SectionContent[]>();
  for (const s of loadSections()) {
    map.set(s.unit, [...(map.get(s.unit) || []), s]);
  }
  return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([no, secs]) => ({
    no,
    code: secs[0]?.paper_code || "",
    en: names[no]?.en || no,
    zh: names[no]?.zh || no,
    secs,
  }));
}

export function loadBanks(): QuestionBank[] {
  const dir = path.join(DATA, "questions");
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json") && !["index.json", "quality-report.json"].includes(f))
    .map((f) => readJson<QuestionBank>(path.join("questions", f)))
    .sort((a, b) => a.section.localeCompare(b.section));
}

export interface NewsItem {
  source: string;
  source_id: string;
  title: string;
  link: string;
  description: string;
  pubDate: string;
  topic_tags: string[];
}

export function loadNews(): { generated_at: string; count: number; items: NewsItem[]; sources: { id: string; status: string; note?: string }[] } {
  return readJson("news/news-latest.json");
}

export function loadCompetitions(): any {
  return readJson("competitions.json");
}

export function loadStats() {
  const sections = loadSections();
  const banks = loadBanks();
  const totalQ = banks.reduce((s, b) => s + b.count, 0);
  const withYear = banks.reduce((s, b) => s + b.questions.filter((q) => q.year_label).length, 0);
  const news = loadNews();
  const comps = loadCompetitions();
  return {
    sections: sections.length,
    topics: banks.length,
    totalQuestions: totalQ,
    withYear,
    news: news.count,
    competitions: comps.competitions.length,
  };
}

export interface Flashcard {
  q: string;
  a: string;
  zh: string;
  kind: string;
}
export interface FlashcardTheme {
  id: string;
  unit: string;
  title: string;
  titleZh: string;
  cards: Flashcard[];
}
export function loadFlashcards(): { total: number; themes: FlashcardTheme[] } {
  return readJson("flashcards.json");
}

export interface StrategyRow {
  section: string;
  topic: string;
  questions: number;
  marks: number;
  withYear: number;
  tier: 1 | 2 | 3;
  share: number; // 占全部已知分值比例
}
export function loadStrategies(): { totalMarks: number; totalQuestions: number; tiers: StrategyRow[] } {
  const banks = loadBanks();
  const bySection = new Map<string, StrategyRow>();
  for (const b of banks) {
    const marks = b.questions.reduce((s, q) => s + (q.marks_total || 0), 0);
    const wy = b.questions.filter((q) => q.year_label).length;
    const cur = bySection.get(b.section);
    if (cur) {
      cur.questions += b.count;
      cur.marks += marks;
      cur.withYear += wy;
      cur.topic += "; " + b.topic;
    } else {
      bySection.set(b.section, { section: b.section, topic: b.topic, questions: b.count, marks, withYear: wy, tier: 3, share: 0 });
    }
  }
  const rows = [...bySection.values()].sort((a, b) => b.marks - a.marks);
  const totalMarks = rows.reduce((s, r) => s + r.marks, 0);
  let cum = 0;
  for (const r of rows) {
    cum += r.marks;
    const share = totalMarks ? cum / totalMarks : 1;
    r.tier = share <= 0.5 ? 1 : share <= 0.8 ? 2 : 3;
    r.share = totalMarks ? r.marks / totalMarks : 0;
  }
  return { totalMarks, totalQuestions: rows.reduce((s, r) => s + r.questions, 0), tiers: rows };
}

export interface AnswerItem {
  id: string;         // 4.3.2:0
  section: string;    // 4.3.2
  sectionId: string;  // 4.3.2 (slugs)
  unit: string;       // Unit 4
  title: string;      // Causes and effects of globalisation
  tier: string;
  marks: number;
  q_en: string;
  q_zh: string;
  a_en: string;
  a_zh: string;
}

/** 从 23 节的 Exam corner 汇总 Model Answers 库（69 条） */
export function loadAnswerBank(): AnswerItem[] {
  const out: AnswerItem[] = [];
  for (const s of loadSections()) {
    (s.exam_corner || []).forEach((e, i) => {
      out.push({
        id: `${s.section_no}:${i}`,
        section: s.section_no,
        sectionId: s.id,
        unit: s.unit,
        title: s.title.en,
        tier: e.tier,
        marks: e.marks,
        q_en: e.question.en,
        q_zh: e.question.zh,
        a_en: e.answer.en,
        a_zh: e.answer.zh,
      });
    });
  }
  return out;
}
