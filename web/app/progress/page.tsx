import { readFileSync } from "fs";
import { join } from "path";
import { loadUnits, loadBanks } from "@/lib/loadData";
import ProgressClient from "@/components/ProgressClient";
import PageHero from "@/components/PageHero";
import { Zh } from "@/components/Zh";

export default function ProgressPage() {
  const units = loadUnits();
  const sections = units.flatMap((u: any) =>
    u.secs.map((s: any) => ({ id: s.id, section_no: s.section_no, title: s.title, unit: u.no }))
  );
  const cards = JSON.parse(readFileSync(join(process.cwd(), "data/flashcards.json"), "utf-8"));
  const chains = JSON.parse(readFileSync(join(process.cwd(), "data/chains.json"), "utf-8"));
  const banks: any[] = loadBanks();
  const totalQuestions = banks.reduce((s: number, b: any) => s + b.count, 0);
  return (
    <>
      <div className="container-x pt-6">
        <PageHero
          eyebrow="YOUR PROGRESS · LOCAL STORAGE"
          title="My Progress"
          zh="学习总览"
          desc={
            <>
              Everything you have revised, flipped, chained and attempted — in one place.
              <Zh> 复习、闪卡、因果链、真题四类进度一页看全。</Zh>
            </>
          }
          stats={[
            <span key="s"><b>{sections.length}</b> sections</span>,
            <span key="c"><b>{cards.total}</b> flashcards</span>,
            <span key="h"><b>{chains.total}</b> chains</span>,
            <span key="q"><b>{totalQuestions}</b> questions</span>,
          ]}
        />
      </div>
      <ProgressClient sections={sections} totalCards={cards.total} totalChains={chains.total} totalQuestions={totalQuestions} />
    </>
  );
}
