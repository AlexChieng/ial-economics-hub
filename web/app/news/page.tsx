import { loadNews } from "@/lib/loadData";
import PageHero from "@/components/PageHero";
import NewsClient from "@/components/NewsClient";
import { Zh } from "@/components/Zh";

export default function NewsPage() {
  const d = loadNews();
  const examLinked = d.items.filter((it: any) => it.topic_tags.some((t: string) => /\d\.\d\.\d/.test(t))).length;
  return (
    <div className="container-x py-6">
      <PageHero
        eyebrow="FINANCIAL NEWS · EXAM-LINKED"
        title="Economics in the News"
        zh="财经新闻"
        desc={
          <>
            What the world economy is doing right now — every story is tagged: exam-linked where it maps to a specification section, or flagged as world context.{" "}
            <Zh>世界正在发生什么——每则新闻都标注考点章节，无法对应考纲的标为「时事参考」，点击标签跳转复习。</Zh>
          </>
        }
        stats={[
          <span key="c"><b>{d.count}</b> stories</span>,
          <span key="t"><b>{examLinked}</b> exam-linked</span>,
          <span key="w"><b>{d.items.length - examLinked}</b> world context</span>,
          <span key="l">summary + original link</span>,
        ]}
      />
      <NewsClient items={d.items} />
    </div>
  );
}
