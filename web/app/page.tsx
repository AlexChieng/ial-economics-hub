import { loadUnits } from "@/lib/loadData";
import BookletClient from "@/components/BookletClient";
import { Zh } from "@/components/Zh";

export default function HomePage() {
  const units = loadUnits();
  return (
    <div className="container-x py-6">
      {/* 品牌行：与参考站同构（标题 + 体系 + 双语声明），非营销内容 */}
      <header className="mb-5 text-center">
        <h1 className="text-2xl font-extrabold md:text-3xl">
          IAL Economics Revision Booklet <Zh>· 复习手册</Zh>
        </h1>
        <p className="mt-1 text-sm" style={{ color: "var(--harrow-muted)" }}>
          Pearson Edexcel IAL Economics (XEC11/YEC11) · full-depth revision
          <Zh> · 中英双语全深度复习</Zh>
        </p>
      </header>
      <BookletClient units={units} />
    </div>
  );
}
