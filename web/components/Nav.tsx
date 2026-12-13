"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS = [
  { href: "/", label: "首页", en: "Home" },
  { href: "/booklet/", label: "复习手册", en: "Booklet" },
  { href: "/papers/", label: "真题题库", en: "Papers" },
  { href: "/news/", label: "财经新闻", en: "News" },
  { href: "/competitions/", label: "竞赛中心", en: "Competitions" },
];

export default function Nav() {
  const pathname = usePathname();
  const [both, setBoth] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("ialLang");
    const v = saved === null ? true : saved === "both";
    setBoth(v);
    document.body.classList.toggle("lang-en", !v);
  }, []);

  const toggle = () => {
    const v = !both;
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
              Edexcel IAL · 中英双语 · 四大模块
            </span>
          </span>
        </Link>
        <nav className="flex flex-wrap gap-1">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={"nav-link" + (pathname === l.href ? " on" : "")}>
              {l.label} <span className="zh">{l.en}</span>
            </Link>
          ))}
        </nav>
        <button className="btn ghost" onClick={toggle}>
          {both ? "EN+中文" : "EN only"}
        </button>
      </div>
    </header>
  );
}
