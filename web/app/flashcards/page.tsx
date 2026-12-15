import { loadFlashcards } from "@/lib/loadData";
import FlashcardClient from "@/components/FlashcardClient";
import PageHero from "@/components/PageHero";
import { Zh } from "@/components/Zh";

export default function FlashcardsPage() {
  const d = loadFlashcards();
  return (
    <>
      <div className="container-x pt-6">
        <PageHero
          eyebrow="KEY TERMS & CONCEPTS · 23 SECTIONS"
          title="Flashcards"
          zh="闪卡"
          desc={
            <>
              Every key term and concept from the 23-section booklet as flip cards — study them all, or quiz one topic at a time.{" "}
              <Zh>把 23 节的核心术语与概念做成翻面卡片——全部学习，或按主题逐个测验。</Zh>
            </>
          }
          stats={[
            <span key="t"><b>{d.total}</b> cards</span>,
            <span key="s"><b>{d.themes.length}</b> sections</span>,
          ]}
        />
      </div>
      <FlashcardClient themes={d.themes} total={d.total} />
    </>
  );
}
