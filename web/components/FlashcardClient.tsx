"use client";

import { useEffect, useMemo, useState } from "react";
import type { FlashcardTheme } from "@/lib/loadData";
import { Zh } from "@/components/Zh";

type Mode = "study" | "quiz";

export default function FlashcardClient({ themes, total }: { themes: FlashcardTheme[]; total: number }) {
  const [activeId, setActiveId] = useState<string>("all");
  const [mode, setMode] = useState<Mode>("study");
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [mastered, setMastered] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setMastered(JSON.parse(localStorage.getItem("ialCardMastered") || "{}"));
  }, []);

  const pool = useMemo(() => {
    const themes2 = activeId === "all" ? themes : themes.filter((t) => t.id === activeId);
    return themes2.flatMap((t) => t.cards.map((c, i) => ({ ...c, key: `${t.id}:${i}`, theme: t.id })));
  }, [themes, activeId]);

  const card = pool[idx];
  const masteredCount = pool.filter((c) => mastered[c.key]).length;

  const mark = (v: boolean) => {
    if (!card) return;
    const next = { ...mastered, [card.key]: v };
    setMastered(next);
    localStorage.setItem("ialCardMastered", JSON.stringify(next));
    setFlipped(false);
    setIdx((i) => (i + 1) % pool.length);
  };

  const go = (d: number) => {
    setFlipped(false);
    setIdx((i) => (i + d + pool.length) % pool.length);
  };

  return (
    <div className="container-x py-6">
      <header className="mb-4 text-center">
        <h1 className="text-2xl font-extrabold md:text-3xl">
          Flashcards <Zh>· 闪卡</Zh>
        </h1>
        <p className="mt-1 text-sm" style={{ color: "var(--harrow-muted)" }}>
          {total} flashcards covering all 23 topics · study and quiz every key term & concept
          <Zh> · {total} 张闪卡覆盖 23 节全部核心术语与概念</Zh>
        </p>
      </header>

      {/* 主题选择 */}
      <div className="mb-4 flex flex-wrap justify-center gap-2">
        <button className={"btn ghost" + (activeId === "all" ? " on" : "")}
          style={activeId === "all" ? { background: "var(--harrow-navy)", color: "#fff" } : {}}
          onClick={() => { setActiveId("all"); setIdx(0); }}>
          All topics 全部（{total}）
        </button>
        {themes.map((t) => {
          const done = t.cards.filter((c, i) => mastered[`${t.id}:${i}`]).length;
          return (
            <button key={t.id} className={"btn ghost" + (activeId === t.id ? " on" : "")}
              style={activeId === t.id ? { background: "var(--harrow-navy)", color: "#fff" } : {}}
              onClick={() => { setActiveId(t.id); setIdx(0); }}>
              {t.id} <span className="text-[11px] opacity-70">{done}/{t.cards.length}</span>
            </button>
          );
        })}
      </div>

      {/* 模式切换 */}
      <div className="mb-4 flex items-center justify-center gap-3">
        <button className={"btn ghost" + (mode === "study" ? " on" : "")}
          style={mode === "study" ? { background: "var(--harrow-green)", color: "#fff" } : {}}
          onClick={() => setMode("study")}>Study 学习</button>
        <button className={"btn ghost" + (mode === "quiz" ? " on" : "")}
          style={mode === "quiz" ? { background: "var(--harrow-wine)", color: "#fff" } : {}}
          onClick={() => setMode("quiz")}>Quiz 测验</button>
        <span className="text-xs" style={{ color: "var(--harrow-muted)" }}>
          mastered 已掌握 {masteredCount}/{pool.length}
        </span>
      </div>

      {/* 卡片 */}
      {card ? (
        <>
          <div className="mx-auto max-w-2xl">
            <div className="card min-h-[260px] cursor-pointer select-none text-center"
              onClick={() => setFlipped((f) => !f)}
              style={{ display: "flex", flexDirection: "column", justifyContent: "center", background: "linear-gradient(135deg,#fff,#faf6ec)" }}>
              <div className="text-[11px] font-semibold tracking-widest" style={{ color: "var(--harrow-gold)" }}>
                {card.theme} · {card.kind.toUpperCase()}
              </div>
              <div className="mt-3 text-lg font-bold">{card.q}</div>
              {flipped && (
                <div className="mt-4 border-t pt-4 text-left text-sm" style={{ borderColor: "var(--harrow-line)" }}>
                  {card.a}
                  {card.zh && <div className="zh mt-2 text-[13px]" style={{ color: "var(--harrow-muted)" }}>{card.zh}</div>}
                </div>
              )}
              {!flipped && (
                <div className="mt-6 text-xs" style={{ color: "var(--harrow-muted)" }}>点击卡片显示答案 Tap to reveal</div>
              )}
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <button className="btn ghost" onClick={() => go(-1)}>← 上一张</button>
              <span className="text-xs" style={{ color: "var(--harrow-muted)" }}>{idx + 1} / {pool.length}</span>
              <button className="btn ghost" onClick={() => go(1)}>下一张 →</button>
            </div>
            {mode === "quiz" && flipped && (
              <div className="mt-3 flex justify-center gap-3">
                <button className="btn" onClick={() => mark(true)}>✓ 记得 Mastered</button>
                <button className="btn ghost" style={{ color: "var(--harrow-wine)" }} onClick={() => mark(false)}>✗ 再复习 Review</button>
              </div>
            )}
            {mode === "quiz" && !flipped && (
              <div className="mt-3 text-center text-xs" style={{ color: "var(--harrow-muted)" }}>
                先回忆答案，再点卡片查看，然后选择「记得 / 再复习」
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="note">该主题暂无卡片。</div>
      )}
    </div>
  );
}
