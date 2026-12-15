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
            <span key="t"><b>{banks.length}</b> topics</span>,
            <span key="q"><b>{total}</b> questions</span>,
            <span key="m"><b>{withMarks}</b> with marks</span>,
            <span key="y"><b>{withYear}</b> with year</span>,
          ]}
        />
        <div className="mb-5 -mt-2 flex flex-wrap items-center gap-2 rounded-2xl border p-3 text-[12.5px]"
          style={{ borderColor: "var(--harrow-line)", background: "var(--surface-warm)", color: "var(--harrow-muted)" }}>
          <b style={{ color: "var(--harrow-wine)" }}>Note:</b> year labels are the data-context years in the question (e.g. 2016–2017); books are compiled from past papers with no official session label. Stems ending in "…" were cut at a table row during PDF extraction (the source contains an Extract/diagram).
          <Zh>本页不含参考答案，请结合复习手册自查。</Zh>
        </div>
      </div>
      <PapersClient banks={banks} />
    </>
  );
}
