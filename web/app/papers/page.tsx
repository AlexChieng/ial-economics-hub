import { loadBanks } from "@/lib/loadData";
import PapersClient from "@/components/PapersClient";
import PageHero from "@/components/PageHero";
import { Zh } from "@/components/Zh";

export default function PapersPage() {
  const banks = loadBanks();
  const total = banks.reduce((s, b) => s + b.count, 0);
  const withYear = banks.reduce((s, b) => s + b.questions.filter((q) => q.year_label).length, 0);
  const withMarks = banks.reduce((s, b) => s + b.questions.filter((q) => q.marks_total).length, 0);
  return (
    <>
      <div className="container-x pt-6">
        <PageHero
          eyebrow="IAL · WEC11–WEC14 · TOPIC PAST PAPERS"
          title="Question Bank"
          zh="真题题库"
          desc={
            <>
              Every past-paper question on all 44 topic books, organised by specification section — with marks and data-year labels.{" "}
              <Zh>全部 44 个主题册真题，按考纲章节归类，标注分值与数据年份。</Zh>
            </>
          }
          stats={[
            <span key="t"><b>{banks.length}</b> 主题</span>,
            <span key="q"><b>{total}</b> 题</span>,
            <span key="m"><b>{withMarks}</b> 题带分值</span>,
            <span key="y"><b>{withYear}</b> 题带年份</span>,
          ]}
        />
        <div className="mb-5 -mt-2 flex flex-wrap items-center gap-2 rounded-2xl border p-3 text-[12.5px]"
          style={{ borderColor: "var(--harrow-line)", background: "#fdf9ee", color: "var(--harrow-muted)" }}>
          <b style={{ color: "var(--harrow-wine)" }}>说明：</b>
          年份标号 = 题目数据情境年份（如 2016–2017）；题册汇编自旧考纲卷，无官方考季标签。末尾带「…」的题干表示 PDF 抽取在表格行处截断（原册含 Extract/图表）。
          <Zh>本页不含参考答案，请结合复习手册自查。</Zh>
        </div>
      </div>
      <PapersClient banks={banks} />
    </>
  );
}
