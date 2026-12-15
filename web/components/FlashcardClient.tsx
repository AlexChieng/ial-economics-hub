"use client";

import { useEffect, useMemo, useState } from "react";
import type { FlashcardTheme } from "@/lib/loadData";
import { Zh } from "@/components/Zh";
import { Layers, Search, Undo2, ChevronLeft, ChevronRight } from "lucide-react";

type Mode = "study" | "quiz";

const microUnits = ["Unit 1", "Unit 3"];

export default function FlashcardClient({ themes, total }: { themes: FlashcardTheme[]; total: number }) {
  const [activeId, setActiveId] = useState<string>("all");
  const [scope, setScope] = useState<"all" | "micro" | "macro">("all");
  const [mode, setMode] = useState<Mode>("study");
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [kw, setKw] = useState("");
  const [mastered, setMastered] = useState<Record<string, boolean>>({});
  const [history, setHistory] = useState<string[]>([]); // 最近评价的卡片 key（Undo 用）
  const [deckOpen, setDeckOpen] = useState(false);

  useEffect(() => {
    setMastered(JSON.parse(localStorage.getItem("ialCardMastered") || "{}"));
  }, []);

  const themeKey = (t: FlashcardTheme, i: number) => `${t.id}:${i}`;

  const scoped = useMemo(
    () => themes.filter((t) => (scope === "all" ? true : scope === "micro" ? microUnits.includes(t.unit) : !microUnits.includes(t.unit))),
    [themes, scope]
  );

  const pool = useMemo(() => {
    const themes2 = activeId === "all" ? scoped : scoped.filter((t) => t.id === activeId);
    return themes2.flatMap((t) =>
      t.cards.map((c, i) => ({ ...c, key: themeKey(t, i), theme: t }))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scoped, activeId]);

  const searchPool = useMemo(() => {
    if (!kw.trim()) return pool;
    const k = kw.toLowerCase();
    return pool.filter((c) => (c.q + " " + c.a + " " + (c.zh || "")).toLowerCase().includes(k));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool, kw]);

  const card = searchPool[idx];
  const masteredCount = pool.filter((c) => mastered[c.key]).length;
  const pct = Math.round((masteredCount / Math.max(1, pool.length)) * 100);

  const persist = (next: Record<string, boolean>) => {
    setMastered(next);
    localStorage.setItem("ialCardMastered", JSON.stringify(next));
  };

  const mark = (v: boolean) => {
    if (!card) return;
    setHistory((h) => [...h.slice(-30), card.key]);
    const next = { ...mastered, [card.key]: v };
    persist(next);
    setFlipped(false);
    setIdx((i) => Math.min(i + 1, searchPool.length - 1));
  };

  const undo = () => {
    const last = history[history.length - 1];
    if (!last) return;
    setHistory((h) => h.slice(0, -1));
    const prev = { ...mastered };
    delete prev[last];
    persist(prev);
  };

  const go = (d: number) => {
    setFlipped(false);
    setIdx((i) => Math.min(Math.max(i + d, 0), searchPool.length - 1));
  };

  const jumpTo = (key: string) => {
    const i = pool.findIndex((c) => c.key === key);
    if (i >= 0) {
      setActiveId("all");
      setIdx(i);
      setFlipped(false);
      setDeckOpen(false);
    }
  };

  return (
    <div className="container-x py-6">
      {/* 总览面板 */}
      <div className="card mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <b className="text-[16px]">Revision dashboard <span className="zh" style={{ color: "var(--harrow-gold)" }}>复习总览</span></b>
            <p className="mt-0.5 text-[12.5px]" style={{ color: "var(--harrow-muted)" }}>
              {total} flashcards · {themes.length} sections
              <Zh> · {total} 张闪卡 · {themes.length} 节 · 覆盖全部主题</Zh>
            </p>
          </div>
          <div className="flex gap-2">
            <button className="btn" onClick={() => { setActiveId("all"); setIdx(0); setMode("study"); }}>
              Study all 全部学习
            </button>
            <button className="btn ghost" style={{ borderColor: "var(--harrow-wine)", color: "var(--harrow-wine)" }}
              onClick={() => { setActiveId("all"); setIdx(0); setMode("quiz"); }}>
              Quiz all 全部测验
            </button>
          </div>
        </div>
        <div className="mt-3">
          <div className="flex items-center justify-between text-[12px]" style={{ color: "var(--harrow-muted)" }}>
            <span>{pct}% mastered 已掌握</span>
            <span>{masteredCount}/{pool.length}</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full" style={{ background: "#efe8d8" }}>
            <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: "var(--harrow-green)" }} />
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-lg border bg-white px-2.5 py-1.5" style={{ borderColor: "var(--harrow-line)" }}>
            <Search size={14} style={{ color: "var(--harrow-muted)" }} />
            <input className="w-44 border-0 bg-transparent text-[13px] outline-none" placeholder="Search all cards"
              value={kw} onChange={(e) => { setKw(e.target.value); setIdx(0); }} />
          </span>
          {(["all", "micro", "macro"] as const).map((s) => (
            <button key={s} className={"rounded-full border px-3 py-1 text-[12.5px] font-semibold" + (scope === s ? " on" : "")}
              style={scope === s ? { background: "var(--harrow-navy)", color: "#fff", borderColor: "var(--harrow-navy)" } : { borderColor: "var(--harrow-line)", background: "#fff" }}
              onClick={() => { setScope(s); setActiveId("all"); setIdx(0); }}>
              {s === "all" ? "All topics 全部" : s === "micro" ? "Microeconomics 微观" : "Macroeconomics 宏观"}
            </button>
          ))}
          <button className="ml-auto rounded-full border px-3 py-1 text-[12.5px] font-semibold" style={{ borderColor: "var(--harrow-line)", background: "#fff" }}
            onClick={() => setDeckOpen((v) => !v)}>
            <Layers size={13} style={{ display: "inline", verticalAlign: "-2px" }} /> Explore the deck（{pool.length}）
          </button>
        </div>

        {deckOpen && (
          <div className="mt-3 max-h-72 overflow-auto rounded-xl border p-3" style={{ borderColor: "var(--harrow-line)", background: "#faf7ef" }}>
            {scoped.map((t) => {
              const done = t.cards.filter((c, i) => mastered[themeKey(t, i)]).length;
              return (
                <section key={t.id} className="mb-2">
                  <h3 className="text-[12.5px] font-bold" style={{ color: "var(--harrow-navy)" }}>
                    {t.id} {t.title} <span className="text-[11px] font-normal" style={{ color: "var(--harrow-muted)" }}>· {done}/{t.cards.length} mastered</span>
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {t.cards.map((c, i) => {
                      const k = themeKey(t, i);
                      return (
                        <button key={k} onClick={() => jumpTo(k)}
                          className="rounded-full border px-2.5 py-1 text-[11.5px]"
                          style={mastered[k] ? { borderColor: "var(--harrow-green)", background: "#eef7f0", color: "var(--harrow-green)" } : { borderColor: "var(--harrow-line)", background: "#fff" }}>
                          {c.q.replace(/^(Define|Explain the key points|Memory hook for):?\s*/i, "").slice(0, 32)}
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>

      {/* 主题行 */}
      <div className="mb-4 grid grid-cols-1 gap-2 md:grid-cols-2">
        {scoped.map((t) => {
          const done = t.cards.filter((c, i) => mastered[themeKey(t, i)]).length;
          const tp = Math.round((done / Math.max(1, t.cards.length)) * 100);
          return (
            <div key={t.id} className={"rounded-xl border p-3 " + (activeId === t.id ? "" : "")}
              style={activeId === t.id ? { borderColor: "var(--harrow-gold)", background: "#fdf9ee" } : { borderColor: "var(--harrow-line)", background: "#fff" }}>
              <div className="flex items-center justify-between gap-2">
                <button className="text-left text-[13.5px] font-bold" style={{ color: "var(--harrow-navy)" }}
                  onClick={() => { setActiveId(t.id); setIdx(0); setFlipped(false); }}>
                  {t.id} · {t.title} <span className="zh" style={{ color: "var(--harrow-muted)" }}>{t.titleZh}</span>
                </button>
                <span className="text-[11.5px]" style={{ color: "var(--harrow-muted)" }}>{t.cards.length} cards · {tp}%</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full" style={{ background: "#efe8d8" }}>
                <div className="h-full rounded-full" style={{ width: `${tp}%`, background: "var(--harrow-green)" }} />
              </div>
              <div className="mt-2 flex gap-2">
                <button className="btn" style={{ padding: "4px 12px", fontSize: 12 }} onClick={() => { setActiveId(t.id); setIdx(0); setMode("study"); }}>
                  Study 学习
                </button>
                <button className="btn ghost" style={{ padding: "4px 12px", fontSize: 12, borderColor: "var(--harrow-wine)", color: "var(--harrow-wine)" }}
                  onClick={() => { setActiveId(t.id); setIdx(0); setMode("quiz"); }}>
                  Quiz 测验
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 卡面 */}
      {card ? (
        <div className="mx-auto max-w-2xl">
          <div className="mb-2 flex items-center justify-between text-[12px]" style={{ color: "var(--harrow-muted)" }}>
            <span>{card.theme.id} · {card.theme.title.slice(0, 40)}</span>
            <span>{mode === "study" ? "Study 学习" : "Quiz 测验"} · {idx + 1}/{searchPool.length}</span>
          </div>
          <div className="card min-h-[250px] cursor-pointer select-none text-center"
            onClick={() => setFlipped((f) => !f)}
            style={{ display: "flex", flexDirection: "column", justifyContent: "center", background: "linear-gradient(135deg,#fff,#faf6ec)" }}>
            <div className="text-[11px] font-semibold tracking-widest" style={{ color: "var(--harrow-gold)" }}>
              {card.theme.id} · {card.kind.toUpperCase()}
            </div>
            <div className="mt-3 px-2 text-lg font-bold">{card.q}</div>
            {flipped && (
              <div className="mt-4 border-t pt-4 text-left text-sm" style={{ borderColor: "var(--harrow-line)" }}>
                {card.a}
                {card.zh && <div className="zh mt-2 text-[13px]" style={{ color: "var(--harrow-muted)" }}>{card.zh}</div>}
              </div>
            )}
            {!flipped && (
              <div className="mt-6 text-xs" style={{ color: "var(--harrow-muted)" }}>Tap to reveal 点击显示答案</div>
            )}
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <button className="btn ghost" onClick={() => go(-1)} disabled={idx === 0}><ChevronLeft size={15} /> Prev 上一张</button>
            <button className="btn ghost" onClick={undo} disabled={!history.length}><Undo2 size={14} /> Undo</button>
            <button className="btn ghost" onClick={() => go(1)} disabled={idx >= searchPool.length - 1}>Next 下一张 <ChevronRight size={15} /></button>
          </div>
          {mode === "quiz" && (
            <div className="mt-3 flex justify-center gap-3">
              <button className="btn" disabled={!flipped} style={flipped ? {} : { opacity: 0.45, cursor: "not-allowed" }} onClick={() => mark(false)}>
                ✗ Needs review 再复习
              </button>
              <button className="btn" disabled={!flipped} style={flipped ? {} : { opacity: 0.45, cursor: "not-allowed" }} onClick={() => mark(true)}>
                ✓ I know this 我掌握
              </button>
            </div>
          )}
          {mode === "quiz" && !flipped && (
            <div className="mt-2 text-center text-xs" style={{ color: "var(--harrow-muted)" }}>
              Recall → flip the card → rate Needs review / I know this
            </div>
          )}
        </div>
      ) : (
        <div className="note">No matching cards.</div>
      )}
    </div>
  );
}
