"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS = [
  { href: "/", label: "复习手册", en: "Booklet" },
  { href: "/flashcards/", label: "闪卡", en: "Flashcards" },
  { href: "/papers/", label: "真题题库", en: "Papers" },
  { href: "/strategies/", label: "复习策略", en: "Strategies" },
  { href: "/exam-skills/", label: "考试技法", en: "Exam Skills" },
  { href: "/news/", label: "新闻", en: "News" },
  { href: "/competitions/", label: "竞赛", en: "Competitions" },
];

export default function Nav() {
  const pathname = usePathname();
  const [both, setBoth] = useState(false);
  const [prog, setProg] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem("ialLang");
    const v = saved === null ? false : saved === "both"; // 默认英文为主，中文为辅
    setBoth(v);
    document.body.classList.toggle("lang-en", !v);
    setProg(JSON.parse(localStorage.getItem("ialBookProg") || "[]").length);
    const onProg = (e: Event) => setProg((e as CustomEvent).detail);
    window.addEventListener("ialProgress", onProg);
    return () => window.removeEventListener("ialProgress", onProg);
  }, []);

  const setLang = (v: boolean) => {
    setBoth(v);
    localStorage.setItem("ialLang", v ? "both" : "en");
    document.body.classList.toggle("lang-en", !v);
  };

  return (
    <header className="site-header">
      <div className="container-x flex flex-wrap items-center justify-between gap-2 py-2.5">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl text-lg"
            style={{ background: "linear-gradient(135deg, var(--harrow-navy), #2a4257)", boxShadow: "var(--shadow-sm)" }}>
            🎓
          </span>
          <span>
            <span className="block text-[17px] font-bold leading-tight" style={{ color: "var(--harrow-navy)" }}>
              A-Level Economics Hub
            </span>
            <span className="block text-[11px] leading-tight" style={{ color: "var(--harrow-muted)" }}>
              Edexcel IAL · 中英双语 · 学习工具
            </span>
          </span>
        </Link>
        <nav className="flex flex-wrap gap-0.5">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={"nav-link" + (pathname === l.href ? " on" : "")}>
              {l.label}
            </Link>
          ))}
        </nav>
        <span className="hidden items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold lg:inline-flex"
          style={{ borderColor: "var(--harrow-line)", background: "#fff" }}>
          <span style={{ color: "var(--harrow-muted)" }}>进度</span>
          <span style={{ color: "var(--harrow-green)" }}>{prog}/23</span>
        </span>
        {/* 参考站式分段语言切换 */}
        <span className="inline-flex overflow-hidden rounded-full border text-xs" style={{ borderColor: "var(--harrow-line)" }}>
          <button onClick={() => setLang(false)}
            className="px-2.5 py-1 font-semibold"
            style={!both ? { background: "var(--harrow-navy)", color: "#fff" } : { color: "var(--harrow-muted)" }}>EN</button>
          <button onClick={() => setLang(true)}
            className="px-2.5 py-1 font-semibold"
            style={both ? { background: "var(--harrow-navy)", color: "#fff" } : { color: "var(--harrow-muted)" }}>EN+中文</button>
        </span>
      </div>
    </header>
  );
}
