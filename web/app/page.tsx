import { loadUnits } from "@/lib/loadData";
import BookletClient from "@/components/BookletClient";
import PageHero from "@/components/PageHero";
import { Zh } from "@/components/Zh";

export default function HomePage() {
  const units = loadUnits();
  return (
    <div className="container-x py-5">
      <PageHero
        compact
        eyebrow="Pearson Edexcel IAL · XEC11 / YEC11"
        title="IAL Economics Revision Booklet"
        zh="复习手册"
        desc={
          <>
            Full-depth bilingual revision across all 23 specification sections — open a section and start.
            <Zh> 全考纲 23 节双语全深度复习，打开一节即可开始。</Zh>
          </>
        }
      />
      <BookletClient units={units} />
    </div>
  );
}
