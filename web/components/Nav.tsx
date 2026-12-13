"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS = [
  { href: "/", label: "首页 Home" },
  { href: "/booklet/", label: "复习手册 Booklet" },
  { href: "/papers/", label: "真题题库 Papers" },
  { href: "/news/", label: "财经新闻 News" },
  { href: "/competitions/", label: "竞赛中心 Competitions" },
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
    <header className="sticky top-0 z-50 border-b backdrop-blur bg-[rgba(253,251,245,0.93)]" style={{ borderColor: "var(--harrow-line)" }}>
      <div className="mx-auto flex max-w-[1060px] flex-wrap items-center justify-between gap-2 px-4 py-2.5">
        <Link href="/" className="text-lg font-bold no-underline" style={{ color: "var(--harrow-navy)" }}>
          🎓 A-Level Economics Hub
          <small className="block text-[11px] font-normal" style={{ color: "var(--harrow-muted)" }}>
            Edexcel IAL Economics · 中英双语 · 四大模块
          </small>
        </Link>
        <nav className="flex flex-wrap gap-1">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={"nav-link" + (pathname === l.href ? " on" : "")}
            >
              {l.label}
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
