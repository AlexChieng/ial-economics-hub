"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BookOpen, BookOpenText, Layers, GitBranch, FileText, Compass, Target, Newspaper, Trophy, Menu, X, Moon, Sun } from "lucide-react";
import { Zh } from "@/components/Zh";

const LINKS = [
  { href: "/", label: "复习手册", en: "Booklet", icon: BookOpen },
  { href: "/flashcards/", label: "闪卡", en: "Flashcards", icon: Layers },
  { href: "/chains/", label: "因果链", en: "Chains", icon: GitBranch },
  { href: "/papers/", label: "真题题库", en: "Papers", icon: FileText },
  { href: "/exam-skills/", label: "考试技法", en: "Exam Skills", icon: Target },
  { href: "/strategies/", label: "复习策略", en: "Strategies", icon: Compass },
  { href: "/answers/", label: "参考答案", en: "Answers", icon: BookOpenText },
  { href: "/news/", label: "新闻", en: "News", icon: Newspaper },
  { href: "/competitions/", label: "竞赛", en: "Competitions", icon: Trophy },
];

export default function Nav() {
  const pathname = usePathname();
  const [both, setBoth] = useState(false);
  const [prog, setProg] = useState(0);
  const [menu, setMenu] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const t = localStorage.getItem("ialTheme") === "dark";
    setDark(t);
    if (t) document.documentElement.setAttribute("data-theme", "dark");
    else document.documentElement.removeAttribute("data-theme");
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    if (next) document.documentElement.setAttribute("data-theme", "dark");
    else document.documentElement.removeAttribute("data-theme");
    localStorage.setItem("ialTheme", next ? "dark" : "light");
  };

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
      <div className="container-x flex flex-wrap items-center justify-between gap-x-2 py-2.5">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl text-lg"
            style={{ background: "linear-gradient(135deg, var(--harrow-navy), #2a4257)", boxShadow: "var(--shadow-sm)" }}>
            🎓
          </span>
          <span className="hidden sm:block">
            <span className="block text-[15px] font-bold leading-tight" style={{ color: "var(--ink)" }}>
              A-Level Economics Hub
            </span>
            <span className="hidden text-[10.5px] leading-tight 2xl:block" style={{ color: "var(--harrow-muted)" }}>
              Edexcel IAL · bilingual study hub
            </span>
          </span>
        </Link>

        {/* 桌面导航 */}
        <nav className="hidden items-center gap-0.5 lg:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={"nav-link flex items-center gap-0.5" + (pathname === l.href ? " on" : "")} title={`${l.en} ${l.label}`}>
              <l.icon size={13} className="hidden 2xl:inline" />
              {l.en}<Zh>{l.label}</Zh>
            </Link>
          ))}
        </nav>

        <Link href="/progress/" className="hidden items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold 2xl:inline-flex"
          style={{ borderColor: "var(--harrow-line)", background: "var(--surface)", color: "var(--ink)" }}
          title="学习总览 My Progress">
          <span className="hidden 2xl:inline" style={{ color: "var(--harrow-muted)" }}>Progress</span>
          <span style={{ color: "var(--harrow-green)" }}>{prog}/23</span>
        </Link>

        <span className="inline-flex overflow-hidden rounded-full border text-xs" style={{ borderColor: "var(--harrow-line)" }}>
          <button onClick={() => setLang(false)}
            className="px-2.5 py-1 font-semibold"
            style={!both ? { background: "var(--harrow-navy)", color: "#fff" } : { color: "var(--harrow-muted)" }}>EN</button>
          <button onClick={() => setLang(true)}
            className="px-2.5 py-1 font-semibold"
            style={both ? { background: "var(--harrow-navy)", color: "#fff" } : { color: "var(--harrow-muted)" }}>EN+中文</button>
        </span>

        <button onClick={toggleTheme} className="rounded-lg border p-1.5" aria-label="Dark mode 暗色模式" title="Dark mode 暗色模式"
          style={{ borderColor: "var(--harrow-line)", color: "var(--ink)" }}>
          {dark ? <Sun size={14} /> : <Moon size={14} />}
        </button>

        <button className="rounded-lg border p-1.5 lg:hidden" style={{ borderColor: "var(--harrow-line)" }}
          onClick={() => setMenu((v) => !v)} aria-label="Menu 菜单">
          {menu ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {menu && (
        <nav className="border-t bg-white px-4 py-3 lg:hidden" style={{ borderColor: "var(--harrow-line)" }}>
          <div className="grid grid-cols-2 gap-1.5">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setMenu(false)}
                className={"flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13.5px] font-medium " + (pathname === l.href ? "" : "")}
                style={pathname === l.href ? { background: "var(--harrow-navy)", color: "#fff" } : { color: "var(--ink)" }}>
                <l.icon size={14} />
                {l.en}<Zh>{l.label}</Zh>
              </Link>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs" style={{ color: "var(--harrow-muted)" }}>
            <span>Progress {prog}/23</span>
            <Link href="/progress/" onClick={() => setMenu(false)} className="font-semibold" style={{ color: "var(--ink)" }}>
              My Progress 学习总览 →
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
