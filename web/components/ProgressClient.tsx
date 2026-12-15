"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BookOpen, Layers, GitBranch, FileText, RotateCcw } from "lucide-react";
import { Zh } from "@/components/Zh";

type Sec = { id: string; section_no: string; title: { en: string; zh: string }; unit: string };

export default function ProgressClient({
  sections,
  totalCards,
  totalChains,
  totalQuestions,
}: {
  sections: Sec[];
  totalCards: number;
  totalChains: number;
  totalQuestions: number;
}) {
  const [revised, setRevised] = useState<string[]>([]);
  const [cards, setCards] = useState<Record<string, boolean>>({});
  const [chains, setChains] = useState<Record<string, boolean>>({});
  const [attempted, setAttempted] = useState<Record<string, boolean>>({});
  const [self, setSelf] = useState<Record<string, string>>({});
  const [reviewCards, setReviewCards] = useState<Record<string, boolean>>({});
  const [chk, setChk] = useState(0);
  const [greet, setGreet] = useState("");

  useEffect(() => {
    setRevised(JSON.parse(localStorage.getItem("ialBookProg") || "[]"));
    setCards(JSON.parse(localStorage.getItem("ialCardMastered") || "{}"));
    setChains(JSON.parse(localStorage.getItem("ialChains") || "{}"));
    setAttempted(JSON.parse(localStorage.getItem("ialAttempted") || "{}"));
    setSelf(JSON.parse(localStorage.getItem("ialAnswerSelf") || "{}"));
    setReviewCards(JSON.parse(localStorage.getItem("ialCardReview") || "{}"));
    let n = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) || "";
      if (k.startsWith("ialChk|") && localStorage.getItem(k) === "1") n++;
    }
    setChk(n);
    const h = new Date().getHours();
    setGreet(h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening");
  }, []);

  const stats = useMemo(() => {
    const cardDone = Object.values(cards).filter(Boolean).length;
    const chainDone = Object.values(chains).filter(Boolean).length;
    const qDone = Object.values(attempted).filter(Boolean).length;
    const revisedN = revised.length;
    const overall = Math.round(
      ((revisedN / Math.max(1, sections.length)) +
        (cardDone / Math.max(1, totalCards)) +
        (chainDone / Math.max(1, totalChains)) +
        (qDone / Math.max(1, totalQuestions))) / 4 * 100
    );
    return { revisedN, cardDone, chainDone, qDone, overall };
  }, [revised, cards, chains, attempted, sections.length, totalCards, totalChains, totalQuestions]);

  const next = sections.filter((s) => !revised.includes(s.id)).slice(0, 4);

  // 自评弱项：答案「没答对」×3 + 闪卡「再复习」×2
  const selfStats = useMemo(() => {
    const got = Object.values(self).filter((v) => v === "got").length;
    const missed = Object.values(self).filter((v) => v === "missed").length;
    const toReview = Object.values(reviewCards).filter(Boolean).length;
    return { got, missed, toReview };
  }, [self, reviewCards]);

  const weak = useMemo(() => {
    const rows = sections
      .map((s) => {
        const prefix = s.section_no + ":";
        let missed = 0, toReview = 0;
        Object.entries(self).forEach(([k, v]) => { if (k.startsWith(prefix) && v === "missed") missed++; });
        Object.keys(reviewCards).forEach((k) => { if (k.startsWith(prefix) && reviewCards[k]) toReview++; });
        return { s, missed, toReview, score: missed * 3 + toReview * 2 };
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score);
    return rows.slice(0, 3);
  }, [sections, self, reviewCards]);

  const reset = () => {
    if (!confirm("Reset all learning progress? This cannot be undone.")) return;
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) || "";
      if (k.startsWith("ial")) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
    setRevised([]); setCards({}); setChains({}); setAttempted({}); setSelf({}); setReviewCards({}); setChk(0);
    window.dispatchEvent(new CustomEvent("ialProgress", { detail: 0 }));
  };

  const tiles = [
    { icon: BookOpen, label: "Booklet", zhLabel: "复习手册", done: stats.revisedN, total: sections.length, unit: "sections", href: "/" },
    { icon: Layers, label: "Flashcards", zhLabel: "闪卡", done: stats.cardDone, total: totalCards, unit: "cards", href: "/flashcards/" },
    { icon: GitBranch, label: "Chains", zhLabel: "因果链", done: stats.chainDone, total: totalChains, unit: "chains", href: "/chains/" },
    { icon: FileText, label: "Papers", zhLabel: "真题题库", done: stats.qDone, total: totalQuestions, unit: "questions", href: "/papers/" },
  ];

  return (
    <div className="container-x py-6">
      {/* 总体进度 */}
      <div className="card mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <b className="text-[16px]">Your revision at a glance <span className="zh" style={{ color: "var(--harrow-gold)" }}>学习总览</span></b>
            <p className="mt-0.5 text-[12.5px]" style={{ color: "var(--harrow-muted)" }}>
              Progress is stored in this browser — not synced across devices
              <Zh>（本机 localStorage）</Zh>
            </p>
            <p className="mt-1.5 text-[13px] font-medium">
              {greet ? greet + " — " : ""}
              {stats.overall === 0
                ? "Start with one section; the Shortest way gets you through it in about ten minutes."
                : stats.overall >= 100
                  ? "Everything complete — you are exam-ready. 🎉"
                  : "You are " + stats.overall + "% through — keep the streak going."}
            </p>
          </div>
          <div className="relative h-[92px] w-[92px] shrink-0">
            <svg viewBox="0 0 100 100" className="h-[92px] w-[92px] -rotate-90">
              <circle cx="50" cy="50" r="40" fill="none" stroke="var(--track)" strokeWidth="9" />
              <circle cx="50" cy="50" r="40" fill="none" stroke="var(--harrow-green)" strokeWidth="9" strokeLinecap={stats.overall > 0 ? "round" : "butt"}
                strokeDasharray={`${(stats.overall * 251.3) / 100} 251.3`} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[20px] font-extrabold leading-none" style={{ color: "var(--harrow-green)" }}>{stats.overall}%</span>
              <span className="mt-0.5 text-[9.5px]" style={{ color: "var(--harrow-muted)" }}>Overall</span>
            </div>
          </div>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full" style={{ background: "var(--track)" }}>
          <div className="h-full rounded-full transition-all" style={{ width: `${stats.overall}%`, background: "var(--harrow-green)" }} />
        </div>
      </div>

      {/* 4 个统计块 */}
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className="card no-underline" style={{ color: "var(--ink)", padding: "16px 18px" }}>
            <div className="flex items-center gap-2 text-[13px] font-bold">
              <t.icon size={15} style={{ color: "var(--harrow-gold)" }} /> {t.label} <Zh>{t.zhLabel}</Zh>
            </div>
            <div className="mt-2 text-2xl font-extrabold">
              {t.done}<span className="text-[14px] font-normal" style={{ color: "var(--harrow-muted)" }}> / {t.total} {t.unit}</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full" style={{ background: "var(--track)" }}>
              <div className="h-full rounded-full" style={{ width: `${(t.done / Math.max(1, t.total)) * 100}%`, background: "var(--harrow-green)" }} />
            </div>
          </Link>
        ))}
      </div>

      {/* What to work on next */}
      <div className="card mb-4">
        <div className="mb-2 flex items-center justify-between">
          <b className="text-[15px]">What to work on next <span className="zh" style={{ color: "var(--harrow-gold)" }}>下一步学什么</span></b>
          <span className="text-[11.5px]" style={{ color: "var(--harrow-muted)" }}>checklist ticked: {chk}</span>
        </div>
        <div className="mb-2 text-[11.5px]" style={{ color: "var(--harrow-muted)" }}>
          Model answers self-check: <b style={{ color: "var(--harrow-green)" }}>{selfStats.got} got</b> ·{" "}
          <b style={{ color: "var(--harrow-wine)" }}>{selfStats.missed} missed</b> · cards to review: <b>{selfStats.toReview}</b>
          {" "}· <Link href="/answers/" className="font-semibold" style={{ color: "var(--ink)" }}>Open model answers →</Link>
        </div>
        {weak.length > 0 ? (
          <div>
            <div className="mb-1.5 text-[12px] font-semibold" style={{ color: "var(--harrow-wine)" }}>Weakest sections <Zh>薄弱环节（按自评）</Zh></div>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
              {weak.map(({ s, missed, toReview, score }) => (
                <Link key={s.id} href={`/#${s.id}`} className="no-underline">
                  <div className="rounded-xl border px-3 py-2.5 text-[13px] transition-colors hover:bg-[var(--surface-warm)]"
                    style={{ borderColor: "var(--harrow-line)", borderLeft: "4px solid var(--harrow-wine)", color: "var(--ink)" }}>
                    <b>{s.section_no} · {s.title.en}</b>
                    <div className="mt-1 text-[11.5px]" style={{ color: "var(--harrow-muted)" }}>
                      {missed > 0 && <>✗ {missed} missed · </>}
                      {toReview > 0 && <>↻ {toReview} to review · </>}
                      priority {score} · Review →
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ) : next.length === 0 ? (
          <div className="note">All 23 sections revised — consolidate with questions or flashcards. <Zh>23 节全部标记已复习。</Zh></div>
        ) : (
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {next.map((s) => (
              <Link key={s.id} href={`/#${s.id}`} className="no-underline">
                <div className="rounded-xl border px-3 py-2.5 text-[13px] transition-colors hover:bg-[var(--surface-warm)]"
                  style={{ borderColor: "var(--harrow-line)", color: "var(--ink)" }}>
                  <b>{s.section_no} · {s.title.en}</b>
                  <div className="text-[11.5px]" style={{ color: "var(--harrow-muted)" }}>{s.unit} · Review →</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="text-center">
        <button className="btn ghost" onClick={reset}>
          <RotateCcw size={13} /> Reset all progress <Zh>重置全部进度</Zh>
        </button>
      </div>
    </div>
  );
}
