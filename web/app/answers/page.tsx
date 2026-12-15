import { loadAnswerBank } from "@/lib/loadData";
import AnswersClient from "@/components/AnswersClient";
import PageHero from "@/components/PageHero";
import { Zh } from "@/components/Zh";

export default function AnswersPage() {
  const items = loadAnswerBank();
  const marksList = [...new Set(items.map((i) => i.marks))].sort((a, b) => a - b);
  return (
    <>
      <div className="container-x pt-6">
        <PageHero
          eyebrow="MODEL ANSWERS · EXAM CORNER · ALL 23 SECTIONS"
          title="Model Answers"
          zh="参考答案库"
          desc={
            <>
              Every Exam-corner question in the booklet, in one browsable bank. Try it first, then reveal the model answer and self-check.{" "}
              <Zh>把 23 节的 Exam corner 题目集中成可浏览的答案库：先自己做，再看答案并自评。</Zh>
            </>
          }
          stats={[
            <span key="a"><b>{items.length}</b> answers</span>,
            <span key="s"><b>{new Set(items.map((i) => i.section)).size}</b> sections</span>,
            <span key="m">{marksList.join(" / ")} marks</span>,
            <span key="f">Try first, then reveal</span>,
          ]}
        />
      </div>
      <AnswersClient items={items} />
    </>
  );
}
