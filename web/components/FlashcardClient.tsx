"use client";

import { useEffect, useMemo, useState } from "react";
import type { FlashcardTheme } from "@/lib/loadData";
import { BiText, Zh } from "@/components/Zh";
import { Layers, Search, Undo2, ChevronLeft, ChevronRight, Shuffle, CheckCircle2 } from "lucide-react";

type Mode = "study" | "quiz";

const microUnits = ["Unit 1", "Unit 3"];
const MASTERED_KEY = "ialCardMastered";
const REVIEW_KEY = "ialCardReview";
const LAST_KEY = "ialFcLast";

function hashStr(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

export default function FlashcardClient({ themes, total }: { themes: FlashcardTheme[]; total: number }) {
  const [activeId, setActiveId] = useState<string>("all");
  const [scope, setScope] = useState<"all" | "micro" | "macro">("all");
  const [mode, setMode] = useState<Mode>("study");
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [kw, setKw] = useState("");
  const [mastered, setMastered] = useState<Record<string, boolean>>({});
  const [review, setReview] = useState<Record<string, boolean>>({});
  const [history, setHistory] = useState<string[]>([]);
  const [deckOpen, setDeckOpen] = useState(false);
  const [includeKnown, setIncludeKnown] = useState(false);
  const [seed, setSeed] = useState(0);
  const [ready, setReady] = useState(false);
  const [scrollTick, setScrollTick] = useState(0);

  useEffect(() => {
    try {
      setMastered(JSON.parse(localStorage.getItem(MASTERED_KEY) || "{}"));
      setReview(JSON.parse(localStorage.getItem(REVIEW_KEY) || "{}"));
      const last = JSON.parse(localStorage.getItem(LAST_KEY) || "null");
      if (last?.activeId) setActiveId(last.activeId);
      if (last?.scope) setScope(last.scope);
      if (last?.mode) setMode(last.mode);
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(LAST_KEY, JSON.stringify({ activeId, scope, mode }));
  }, [ready, activeId, scope, mode]);

  // 选择牌组后滚动到卡面（等卡面渲染完成）
  useEffect(() => {
    if (!scrollTick) return;
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => document.querySelector("[data-fc-card]")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    });
    return () => cancelAnimationFrame(id);
  }, [scrollTick, activeId, mode]);

  const themeKey = (t: FlashcardTheme, i: number) => `${t.id}:${i}`;

  const scoped = useMemo(
    () => themes.filter((t) => (scope === "all" ? true : scope === "micro" ? microUnits.includes(t.unit) : !microUnits.includes(t.unit))),
    [themes, scope]
  );

  const pool = useMemo(() => {
    const themes2 = activeId === "all" ? scoped : scoped.filter((t) => t.id === activeId);
    return themes2.flatMap((t) => t.cards.map((c, i) => ({ ...c, key: themeKey(t, i), theme: t })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scoped, activeId]);

  const filtered = useMemo(() => {
    if (!kw.trim()) return pool;
    const k = kw.toLowerCase();
    return pool.filter((c) => (c.q + " " + c.a + " " + (c.zh || "")).toLowerCase().includes(k));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool, kw]);

  const queue = useMemo(() => {
    const base = includeKnown ? filtered : filtered.filter((c) => !mastered[c.key]);
    if (!seed) return base;
    return [...base].sort((a, b) => hashStr(a.key + seed) - hashStr(b.key + seed));
  }, [filtered, includeKnown, mastered, seed]);

  const safeIdx = Math.min(idx, Math.max(0, queue.length - 1));
  const card = queue[safeIdx];
  const masteredCount = pool.filter((c) => mastered[c.key]).length;
  const reviewCount = Math.max(0, pool.length - masteredCount);
  const pct = Math.round((masteredCount / Math.max(1, pool.length)) * 100);

  const persist = (m: Record<string, boolean>, r: Record<string, boolean>) => {
    setMastered(m);
    setReview(r);
    localStorage.setItem(MASTERED_KEY, JSON.stringify(m));
    localStorage.setItem(REVIEW_KEY, JSON.stringify(r));
  };

  const mark = (known: boolean) => {
    if (!card) return;
    setHistory((h) => [...h.slice(-30), card.key]);
    const m = { ...mastered };
    const r = { ...review };
    if (known) {
      m[card.key] = true;
      delete r[card.key];
    } else {
      delete m[card.key];
      r[card.key] = true;
    }
    persist(m, r);
    setFlipped(false);
  };

  const undo = () => {
    const last = history[history.length - 1];
    if (!last) return;
    setHistory((h) => h.slice(0, -1));
    const m = { ...mastered };
    const r = { ...review };
    delete m[last];
    delete r[last];
    persist(m, r);
    // 定位到该卡
    const base = includeKnown ? filtered : filtered.filter((c) => !m[c.key]);
    const pos = base.findIndex((c) => c.key === last);
    if (pos >= 0) setIdx(pos);
    setFlipped(false);
  };

  const go = (d: number) => {
    setFlipped(false);
    setIdx(Math.min(Math.max(safeIdx + d, 0), Math.max(0, queue.length - 1)));
  };

  const scrollToCard = () => setScrollTick((t) => t + 1);

  const jumpTo = (key: string) => {
    const i = pool.findIndex((c) => c.key === key);
    if (i < 0) return;
    const c = pool[i];
    setActiveId("all");
    setDeckOpen(false);
    setFlipped(false);
    if (mastered[key] && !includeKnown) setIncludeKnown(true);
    const base = includeKnown ? pool : pool.filter((x) => !mastered[x.key]);
    const base2 = mastered[key] && !includeKnown ? pool : base;
    const pos = base2.findIndex((x) => x.key === key);
    setIdx(Math.max(0, pos));
    void c;
    scrollToCard();
  };

  // 键盘快捷键：Space 翻面；1 = Needs review；2 = I know this；Z = Undo；←/→ 切换
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space") { e.preventDefault(); setFlipped((f) => !f); return; }
      if (e.key === "1" && flipped && mode === "quiz") { mark(false); return; }
      if (e.key === "2" && flipped && mode === "quiz") { mark(true); return; }
      if (e.key === "z" || e.key === "Z") { undo(); return; }
      if (e.key === "ArrowRight") { go(1); return; }
      if (e.key === "ArrowLeft") { go(-1); return; }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card, flipped, mode, mastered, review, history, queue.length, includeKnown, filtered]);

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
            <button className="btn" onClick={() => { setActiveId("all"); setIdx(0); setMode("study"); setFlipped(false); scrollToCard(); }}>
              Study all <Zh>全部学习</Zh>
            </button>
            <button className="btn ghost" style={{ borderColor: "var(--harrow-wine)", color: "var(--harrow-wine)" }}
              onClick={() => { setActiveId("all"); setIdx(0); setMode("quiz"); setFlipped(false); scrollToCard(); }}>
              Quiz all <Zh>全部测验</Zh>
            </button>
          </div>
        </div>
        <div className="mt-3">
          <div className="flex items-center justify-between text-[12px]" style={{ color: "var(--harrow-muted)" }}>
            <span>{pct}% mastered <Zh>已掌握</Zh></span>
            <span>{masteredCount}/{pool.length}</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full" style={{ background: "var(--track)" }}>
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
              style={scope === s ? { background: "var(--harrow-navy)", color: "#fff", borderColor: "var(--harrow-navy)" } : { borderColor: "var(--harrow-line)", background: "var(--surface)" }}
              onClick={() => { setScope(s); setActiveId("all"); setIdx(0); setFlipped(false); }}>
              {s === "all" ? <>All topics <Zh>全部</Zh></> : s === "micro" ? <>Microeconomics <Zh>微观</Zh></> : <>Macroeconomics <Zh>宏观</Zh></>}
            </button>
          ))}
          <button className="rounded-full border px-3 py-1 text-[12.5px] font-semibold" style={{ borderColor: "var(--harrow-line)", background: "var(--surface)" }}
            onClick={() => setIncludeKnown((v) => !v)} title="Toggle known cards in the queue">
            {includeKnown ? "Hide known cards" : "Include known cards"}
          </button>
          <button className="rounded-full border px-3 py-1 text-[12.5px] font-semibold" style={{ borderColor: "var(--harrow-line)", background: "var(--surface)" }}
            onClick={() => { setSeed(Date.now()); setIdx(0); setFlipped(false); }}>
            <Shuffle size={13} style={{ display: "inline", verticalAlign: "-2px" }} /> Shuffle
          </button>
          <button className="ml-auto rounded-full border px-3 py-1 text-[12.5px] font-semibold" style={{ borderColor: "var(--harrow-line)", background: "var(--surface)" }}
            onClick={() => setDeckOpen((v) => !v)}>
            <Layers size={13} style={{ display: "inline", verticalAlign: "-2px" }} /> Explore the deck（{pool.length}）
          </button>
        </div>

        {deckOpen && (
          <div className="mt-3 max-h-72 overflow-auto rounded-xl border p-3" style={{ borderColor: "var(--harrow-line)", background: "var(--surface-2)" }}>
            {scoped.map((t) => {
              const done = t.cards.filter((c, i) => mastered[themeKey(t, i)]).length;
              return (
                <section key={t.id} className="mb-2">
                  <h3 className="text-[12.5px] font-bold" style={{ color: "var(--ink)" }}>
                    {t.id} {t.title} <span className="text-[11px] font-normal" style={{ color: "var(--harrow-muted)" }}>· {done}/{t.cards.length} mastered</span>
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {t.cards.map((c, i) => {
                      const k = themeKey(t, i);
                      return (
                        <button key={k} onClick={() => jumpTo(k)}
                          className="rounded-full border px-2.5 py-1 text-[11.5px]"
                          style={mastered[k] ? { borderColor: "var(--harrow-green)", background: "var(--tint-green)", color: "var(--harrow-green)" } : { borderColor: "var(--harrow-line)", background: "var(--surface)" }}>
                          <BiText text={c.q.replace(/^(Define|Explain the key points|Memory hook for):?\s*/i, "").slice(0, 32)} />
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

      {/* 主题列表 */}
      <div className="mb-5">
        <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-8">
          {scoped.map((t) => {
            const done = t.cards.filter((c, i) => mastered[themeKey(t, i)]).length;
            const tp = Math.round((done / Math.max(1, t.cards.length)) * 100);
            return (
              <div key={t.id} className="flex items-center gap-3 border-b py-2.5" style={{ borderColor: "var(--harrow-line)" }}>
                <div className="min-w-0 flex-1">
                  <button className="block max-w-full truncate text-left text-[13.5px] font-semibold"
                    style={{ color: activeId === t.id ? "var(--harrow-gold)" : "var(--ink)" }}
                    onClick={() => { setActiveId(t.id); setIdx(0); setFlipped(false); scrollToCard(); }}>
                    {t.id} · {t.title} <span className="zh" style={{ color: "var(--harrow-muted)" }}>{t.titleZh}</span>
                  </button>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="h-1 w-24 overflow-hidden rounded-full" style={{ background: "var(--track)" }}>
                      <div className="h-full rounded-full" style={{ width: `${tp}%`, background: "var(--harrow-green)" }} />
                    </div>
                    <span className="text-[11px]" style={{ color: "var(--harrow-muted)" }}>{t.cards.length} cards · {tp}%</span>
                  </div>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button className="rounded-full px-2.5 py-1 text-[11.5px] font-semibold"
                    style={{ color: "var(--harrow-green)", background: "var(--tint-green)" }}
                    onClick={() => { setActiveId(t.id); setIdx(0); setMode("study"); setFlipped(false); scrollToCard(); }}>
                    Study <Zh>学习</Zh>
                  </button>
                  <button className="rounded-full px-2.5 py-1 text-[11.5px] font-semibold"
                    style={{ color: "var(--harrow-wine)", background: "var(--tint-wine)" }}
                    onClick={() => { setActiveId(t.id); setIdx(0); setMode("quiz"); setFlipped(false); scrollToCard(); }}>
                    Quiz <Zh>测验</Zh>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 卡面 */}
      {card ? (
        <div data-fc-card className="mx-auto max-w-3xl" style={{ scrollMarginTop: 84 }}>
          <div className="mb-2 flex items-center justify-between text-[12px]" style={{ color: "var(--harrow-muted)" }}>
            <span>{card.theme.id} · {card.theme.title.slice(0, 40)}</span>
            <span>{mode === "study" ? <>Study <Zh>学习</Zh></> : <>Quiz <Zh>测验</Zh></>} · Card {safeIdx + 1} of {queue.length}</span>
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_180px]">
            <div>
              <div className="card min-h-[250px] cursor-pointer select-none text-center"
                onClick={() => setFlipped((f) => !f)}
                style={{ display: "flex", flexDirection: "column", justifyContent: "center", background: "linear-gradient(135deg,var(--surface),var(--surface-3))" }}>
                <div className="text-[11px] font-semibold tracking-widest" style={{ color: "var(--harrow-gold)" }}>
                  {card.theme.id} · {card.kind.toUpperCase()}
                </div>
                <div className="mt-3 px-2 text-lg font-bold"><BiText text={card.q} /></div>
                {flipped && (
                  <div className="mt-4 border-t pt-4 text-left text-sm" style={{ borderColor: "var(--harrow-line)" }}>
                    {card.a}
                    {card.zh && <div className="zh mt-2 text-[13px]" style={{ color: "var(--harrow-muted)" }}>{card.zh}</div>}
                  </div>
                )}
                {!flipped && (
                  <div className="mt-6 text-xs" style={{ color: "var(--harrow-muted)" }}>Tap to reveal <Zh>点击显示答案</Zh></div>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <button className="btn ghost" onClick={() => go(-1)} disabled={safeIdx === 0}><ChevronLeft size={15} /> Prev <Zh>上一张</Zh></button>
                <button className="btn ghost" onClick={undo} disabled={!history.length}><Undo2 size={14} /> Undo</button>
                <button className="btn ghost" onClick={() => go(1)} disabled={safeIdx >= queue.length - 1}>Next <Zh>下一张</Zh> <ChevronRight size={15} /></button>
              </div>
              {mode === "quiz" && (
                <div className="mt-3 flex justify-center gap-3">
                  <button className="btn" disabled={!flipped} style={flipped ? {} : { opacity: 0.45, cursor: "not-allowed" }} onClick={() => mark(false)}>
                    ✗ Needs review <Zh>再复习</Zh>
                  </button>
                  <button className="btn" disabled={!flipped} style={flipped ? {} : { opacity: 0.45, cursor: "not-allowed" }} onClick={() => mark(true)}>
                    ✓ I know this <Zh>我掌握</Zh>
                  </button>
                </div>
              )}
              {mode === "quiz" && !flipped && (
                <div className="mt-2 text-center text-xs" style={{ color: "var(--harrow-muted)" }}>
                  Recall → flip the card → rate Needs review (1) / I know this (2) · Shortcuts: Space flip · Z undo
                </div>
              )}
            </div>

            {/* 卡堆视觉（Scridodo 式 Needs review / I know this） */}
            <div className="hidden lg:block">
              <div className="rounded-2xl border p-3 text-center" style={{ borderColor: "var(--harrow-line)", background: "var(--surface)" }}>
                <div className="relative mx-auto mb-2 h-14 w-28">
                  <span className="absolute left-1 top-3 h-9 w-24 rotate-[-6deg] rounded-lg" style={{ background: "#e9e1cf" }} />
                  <span className="absolute left-2 top-1.5 h-9 w-24 rotate-[-2deg] rounded-lg" style={{ background: "#d8ccb2" }} />
                  <span className="absolute left-3 top-0 h-9 w-24 rounded-lg" style={{ background: "#bfae86" }} />
                </div>
                <div className="flex items-center justify-between text-[11.5px]">
                  <span style={{ color: "var(--harrow-muted)" }}>Needs review</span>
                  <b style={{ color: "var(--harrow-wine)" }}>{reviewCount}</b>
                </div>
                <div className="mt-3 border-t pt-3" style={{ borderColor: "var(--harrow-line)" }}>
                  <div className="relative mx-auto mb-2 h-14 w-28">
                    <span className="absolute left-1 top-3 h-9 w-24 rotate-[5deg] rounded-lg" style={{ background: "#cfe8d6" }} />
                    <span className="absolute left-2 top-1.5 h-9 w-24 rotate-[2deg] rounded-lg" style={{ background: "#a9d6b6" }} />
                    <span className="absolute left-3 top-0 h-9 w-24 rounded-lg" style={{ background: "#2e7d4f" }} />
                  </div>
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span style={{ color: "var(--harrow-muted)" }}>I know this</span>
                    <b style={{ color: "var(--harrow-green)" }}>{masteredCount}</b>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="note">
          {filtered.length === 0 ? "No matching cards." : (
            <span>
              <CheckCircle2 size={14} style={{ display: "inline", verticalAlign: "-2px", color: "var(--harrow-green)" }} />{" "}
              All caught up — every card in this selection is mastered.{" "}
              <button className="btn ghost" style={{ marginLeft: 6, padding: "3px 10px", fontSize: 12 }} onClick={() => setIncludeKnown(true)}>
                Review known cards
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
