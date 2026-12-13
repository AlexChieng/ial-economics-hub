import Link from "next/link";
import { loadStats } from "@/lib/loadData";
import { Zh } from "@/components/Zh";

export default function HomePage() {
  const s = loadStats();
  const modules = [
    {
      num: "MODULE 01 · BOOKLET",
      icon: "📖",
      color: "var(--harrow-navy)",
      title: "按章节复习",
      titleEn: "Booklet",
      desc: "IAL 四单元 23 节全考点：最短理解路径、考纲清单、双语精讲、关键表格、记忆钩子、满分答题模板。",
      stat: `✅ ${s.sections}/23 节 · 双语 · 进度保存`,
      href: "/booklet/",
    },
    {
      num: "MODULE 02 · QUESTION BANK",
      icon: "🎯",
      color: "var(--harrow-green)",
      title: "按章节练真题",
      titleEn: "Papers",
      desc: "44 个主题共 1,129 题按考纲归类；每题标注年份与分值，支持筛选与搜索，在线浏览。",
      stat: `✅ ${s.totalQuestions} 题 · ${s.withYear} 题带年份 · 禁下载`,
      href: "/papers/",
    },
    {
      num: "MODULE 03 · NEWS",
      icon: "📰",
      color: "var(--harrow-gold)",
      title: "最新财经新闻",
      titleEn: "News",
      desc: "经济学人 / FT / BBC / WSJ 聚合，双语摘要 + 考点雷达：每则新闻自动关联考纲章节与真题。",
      stat: `✅ 管线就绪 · 最新 ${s.news} 条`,
      href: "/news/",
    },
    {
      num: "MODULE 04 · COMPETITIONS",
      icon: "🏆",
      color: "var(--harrow-wine)",
      title: "经济学比赛更新",
      titleEn: "Competitions",
      desc: "IEO、NEC、John Locke、Marshall 等赛事日历 + 备赛资源路径（自动关联章节与真题）。",
      stat: `✅ ${s.competitions} 项赛事收录`,
      href: "/competitions/",
    },
  ];
  return (
    <div className="container-x">
      {/* Hero */}
      <section className="py-14 text-center fade-in">
        <div className="mx-auto mb-4 max-w-fit rounded-full border px-4 py-1.5 text-xs font-semibold tracking-wide"
          style={{ borderColor: "var(--harrow-line)", background: "rgba(255,255,255,.7)", color: "var(--harrow-gold)" }}>
          Pearson Edexcel IAL Economics · 双语全深度复习 · 卓越方案
        </div>
        <div className="mx-auto mb-5 flex max-w-fit flex-wrap justify-center gap-2">
          <span className="chip navy">📖 23 节双语复习</span>
          <span className="chip green">🎯 {s.totalQuestions} 道真题</span>
          <span className="chip gold">📰 财经新闻雷达</span>
          <span className="chip wine">🏆 7 项经济学赛事</span>
        </div>
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">
          按章节学 · 按章节练
          <span className="block mt-2 bg-clip-text text-transparent"
            style={{ backgroundImage: "linear-gradient(120deg, #b4893c, #7d2333 60%, #2b5f8a)" }}>
            看世界 · 打比赛
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-[15px]" style={{ color: "var(--harrow-muted)" }}>
          仿照 IGCSE 双语复习站模式，为 Edexcel IAL Economics 打造的一站式备考平台。
          <Zh>四个模块互相打通：每一则新闻、每一道真题，都指向一个知识点。</Zh>
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/booklet/" className="btn navy">📖 开始复习</Link>
          <Link href="/papers/" className="btn">🎯 刷真题</Link>
        </div>
      </section>

      {/* 模块卡片 */}
      <section className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {modules.map((m) => (
          <Link key={m.href} href={m.href} className="card group relative overflow-hidden" style={{ display: "block", color: "var(--harrow-navy)" }}>
            <span className="absolute inset-x-0 top-0 h-1.5" style={{ background: `linear-gradient(90deg, ${m.color}, transparent)` }} />
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl"
                style={{ background: `color-mix(in srgb, ${m.color} 12%, white)`, boxShadow: "var(--shadow-sm)" }}>
                {m.icon}
              </span>
              <div>
                <div className="text-[11px] font-semibold tracking-widest" style={{ color: m.color }}>{m.num}</div>
                <h3 className="mt-0.5 text-lg font-bold">
                  {m.title} <span className="text-sm font-medium" style={{ color: "var(--harrow-muted)" }}>{m.titleEn}</span>
                </h3>
              </div>
            </div>
            <p className="mt-3 text-[13.5px]" style={{ color: "var(--harrow-muted)" }}>{m.desc}</p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs font-bold" style={{ color: "var(--harrow-green)" }}>{m.stat}</span>
              <span className="text-sm font-semibold opacity-0 transition-opacity group-hover:opacity-100" style={{ color: m.color }}>进入 →</span>
            </div>
          </Link>
        ))}
      </section>

      {/* 学习闭环 */}
      <section className="card mb-10" style={{ background: "linear-gradient(135deg, #fff, #faf6ec)" }}>
        <h2 className="text-xl font-bold">🔄 学习闭环：学 → 练 → 用 → 赛</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 text-[13.5px] sm:grid-cols-4">
          {[
            { t: "① 学", d: "在复习手册按考纲 23 节系统学习，双语精讲 + 关键表格" },
            { t: "② 练", d: "学完一节立即刷本节真题，1,129 题按知识点归类" },
            { t: "③ 用", d: "财经新闻室用真实世界案例检验所学，考点雷达自动关联" },
            { t: "④ 赛", d: "竞赛中心备赛路径把知识转化为 IEO/NEC/论文赛奖项" },
          ].map((x) => (
            <div key={x.t} className="rounded-xl border p-4" style={{ borderColor: "var(--harrow-line)", background: "#fff" }}>
              <b className="text-base" style={{ color: "var(--harrow-wine)" }}>{x.t}</b>
              <p className="mt-1" style={{ color: "var(--harrow-muted)" }}>{x.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 网站特色（老师要求） */}
      <section className="mb-10 grid grid-cols-2 gap-3 text-center text-[13px] md:grid-cols-4">
        {[
          ["🌐", "中英双语", "EN / EN+中文 一键切换"],
          ["📊", "关键表格", "23 节内含 72 张教材级表格"],
          ["🛡️", "禁下载", "真题仅在线浏览，无下载入口"],
          ["⚡", "考点雷达", "新闻自动关联考纲章节与真题"],
        ].map(([icon, t, d]) => (
          <div key={t} className="rounded-2xl border px-3 py-4" style={{ borderColor: "var(--harrow-line)", background: "rgba(255,255,255,.8)" }}>
            <div className="text-xl">{icon}</div>
            <div className="mt-1 font-bold">{t}</div>
            <div style={{ color: "var(--harrow-muted)" }}>{d}</div>
          </div>
        ))}
      </section>

      <div className="note mb-12">
        📌 本站与参考站同技术栈（Next.js + Tailwind + Geist + harrow 主题）。内容为 AI 初稿并经双重审计修正（draft），
        教师审校后随时热更新。真题版权归 Pearson Edexcel，在线浏览、禁止下载。
      </div>
    </div>
  );
}
