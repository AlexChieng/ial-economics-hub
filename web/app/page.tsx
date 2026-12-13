import Link from "next/link";
import { loadStats } from "@/lib/loadData";
import { Zh } from "@/components/Zh";

export default function HomePage() {
  const s = loadStats();
  const modules = [
    {
      num: "MODULE 01 · BOOKLET",
      title: "按章节复习",
      desc: "IAL 四单元 23 节全考点：最短理解路径、考纲清单、双语精讲、关键表格、记忆钩子、满分答题模板。",
      stat: `✅ ${s.sections}/23 节 · 双语 · 进度保存`,
      href: "/booklet/",
      zh: "IAL 四单元 23 节全考点",
    },
    {
      num: "MODULE 02 · QUESTION BANK",
      title: "按章节练真题",
      desc: "44 个主题共 1,129 题按考纲归类；每题标注年份与分值，支持筛选与搜索，在线浏览。",
      stat: `✅ ${s.totalQuestions} 题 · ${s.withYear} 题带年份 · 禁下载`,
      href: "/papers/",
      zh: "44 个主题共 1,129 题",
    },
    {
      num: "MODULE 03 · NEWS",
      title: "最新财经新闻",
      desc: "经济学人 / FT / BBC / WSJ 聚合，双语摘要 + 考点雷达：每则新闻自动关联考纲章节与真题。",
      stat: `✅ 管线就绪 · 最新 ${s.news} 条`,
      href: "/news/",
      zh: "经济学人 / FT / BBC / WSJ 聚合",
    },
    {
      num: "MODULE 04 · COMPETITIONS",
      title: "经济学比赛更新",
      desc: "IEO、NEC、John Locke、Marshall 等赛事日历 + 备赛资源路径（自动关联章节与真题）。",
      stat: `✅ ${s.competitions} 项赛事收录`,
      href: "/competitions/",
      zh: "IEO、NEC、John Locke 等赛事日历",
    },
  ];
  return (
    <div className="mx-auto max-w-[1060px] px-4">
      <div className="py-9 text-center">
        <h1 className="text-3xl font-bold">按章节学 · 按章节练 · 看世界 · 打比赛</h1>
        <p className="mx-auto mt-3 max-w-2xl" style={{ color: "var(--harrow-muted)" }}>
          仿照 IGCSE 双语复习站模式，为 Edexcel IAL Economics 打造的一站式备考平台。
          <Zh>四个模块互相打通：每一则新闻、每一道真题，都指向一个知识点。</Zh>
        </p>
        <div className="mt-4">
          <span className="chip">① 章节复习手册</span>
          <span className="chip">② 章节真题库</span>
          <span className="chip yr">③ 财经新闻室</span>
          <span className="chip" style={{ background: "var(--harrow-wine)", color: "#fff", borderColor: "var(--harrow-wine)" }}>④ 竞赛中心</span>
        </div>
      </div>
      <div className="mb-9 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {modules.map((m) => (
          <Link key={m.href} href={m.href} className="card no-underline" style={{ color: "var(--harrow-navy)" }}>
            <div className="text-[11px] tracking-wide" style={{ color: "var(--harrow-gold)" }}>{m.num}</div>
            <h3 className="my-1 text-lg font-bold">{m.title}</h3>
            <p className="text-[13px]" style={{ color: "var(--harrow-muted)" }}>
              {m.desc} <Zh>{m.zh}</Zh>
            </p>
            <div className="mt-2 text-xs font-bold" style={{ color: "var(--harrow-green)" }}>{m.stat}</div>
          </Link>
        ))}
      </div>
      <div className="note">
        📌 本站在 Next.js + Tailwind 上重建（与参考站同技术栈）。内容为 AI 初稿并经子代理审计修正（draft），
        上线前请按《06-教师审校清单.md》完成教师审校。真题版权归 Pearson Edexcel，在线浏览、禁止下载。
      </div>
    </div>
  );
}
