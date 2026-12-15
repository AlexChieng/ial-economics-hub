"use client";

import { useEffect, useMemo, useState } from "react";
import { Zh } from "@/components/Zh";
import Diagram from "@/components/Diagram";
import { GitBranch, CheckCircle2, RotateCcw, ChevronRight } from "lucide-react";

type Chain = {
  id: string;
  title: { en: string; zh: string };
  tags: string[];
  diagram: any;
  steps: { en: string; zh: string; dstate: string }[];
};
type Theme = { section: string; unit: string; title: { en: string; zh: string }; chains: Chain[] };

const STEP_COLORS = ["#7d4ea0", "#7a6a1f", "#2b5f8a", "#2e7d4f", "#b4893c"];

/** [[term]] → 点状下划线 */
function Terms({ text }: { text: string }) {
  const parts = text.split(/(\[\[[^\]]+\]\])/g);
  return (
    <>
      {parts.map((p, i) => {
        const m = p.match(/^\[\[([^\]]+)\]\]$/);
        if (m) {
          return (
            <b key={i} style={{ borderBottom: "2px dotted var(--harrow-gold)", fontWeight: 600 }}>
              {m[1]}
            </b>
          );
        }
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

export default function ChainsClient({ themes }: { themes: Theme[] }) {
  const [sec, setSec] = useState<string>(themes[0]?.section || "");
  const [chainIdx, setChainIdx] = useState(0);
  const [revealed, setRevealed] = useState(1);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [scope, setScope] = useState<"all" | "micro" | "macro">("all");
  const [scrollTick, setScrollTick] = useState(0);
  const visibleThemes = useMemo(
    () => (scope === "all" ? themes : themes.filter((t) => (scope === "micro" ? ["Unit 1", "Unit 3"].includes(t.unit) : !["Unit 1", "Unit 3"].includes(t.unit)))),
    [themes, scope]
  );

  useEffect(() => {
    setDone(JSON.parse(localStorage.getItem("ialChains") || "{}"));
  }, []);

  const theme = useMemo(() => visibleThemes.find((t) => t.section === sec) || visibleThemes[0], [visibleThemes, sec]);
  const chain: Chain | undefined = theme?.chains[chainIdx];

  useEffect(() => {
    setChainIdx(0);
    setRevealed(1);
  }, [sec]);

  const complete = () => {
    if (!chain) return;
    const next = { ...done, [chain.id]: true };
    setDone(next);
    localStorage.setItem("ialChains", JSON.stringify(next));
  };

  const nextChain = () => {
    if (!theme) return;
    if (chainIdx + 1 < theme.chains.length) {
      setChainIdx((i) => i + 1);
      setRevealed(1);
    } else {
      const idx = visibleThemes.indexOf(theme);
      if (idx + 1 < visibleThemes.length) {
        setSec(visibleThemes[idx + 1].section);
        setScrollTick((t) => t + 1);
      }
    }
  };

  const allRevealed = chain ? revealed >= chain.steps.length : false;
  const lastState = chain?.steps[revealed - 1]?.dstate;

  // 完成即自动记录 explored（不再需要手动点按钮）
  useEffect(() => {
    if (!chain || !allRevealed) return;
    if (done[chain.id]) return;
    const next = { ...done, [chain.id]: true };
    setDone(next);
    localStorage.setItem("ialChains", JSON.stringify(next));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chain, allRevealed]);

  // 选择主题后滚动到链面板（等 React 渲染完成）
  useEffect(() => {
    if (!scrollTick) return;
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => document.getElementById("chainpanel")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    });
    return () => cancelAnimationFrame(id);
  }, [scrollTick, sec]);

  // 键盘：Space / → 展开下一步或下一条链；R 重新开始
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
      if (!chain) return;
      if (e.code === "Space" || e.key === "ArrowRight") {
        e.preventDefault();
        if (revealed < chain.steps.length) setRevealed((r) => r + 1);
        else nextChain();
      } else if (e.key === "r" || e.key === "R") {
        setRevealed(1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chain, revealed, chainIdx, theme]);

  return (
    <div className="container-x py-6">
      {/* 主题网格 */}
      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        {(["all", "micro", "macro"] as const).map((s) => (
          <button key={s} className={"rounded-full border px-3 py-1 text-[12.5px] font-semibold" + (scope === s ? " on" : "")}
            style={scope === s ? { background: "var(--harrow-navy)", color: "#fff", borderColor: "var(--harrow-navy)" } : { borderColor: "var(--harrow-line)", background: "var(--surface)" }}
            onClick={() => setScope(s)}>
            {s === "all" ? "All topics" : s === "micro" ? <>Microeconomics <Zh>微观</Zh></> : <>Macroeconomics <Zh>宏观</Zh></>}
          </button>
        ))}
        <span className="ml-2 text-[12px]" style={{ color: "var(--harrow-muted)" }}>
          Shortcuts: Space / → reveal · R restart
        </span>
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select
          className="max-w-full rounded-lg border bg-white px-2.5 py-2 text-[13px]"
          style={{ borderColor: "var(--harrow-line)" }}
          value={sec}
          onChange={(e) => {
            setSec(e.target.value);
            setScrollTick((t) => t + 1);
          }}
          aria-label="Choose a topic"
        >
          {visibleThemes.map((t) => (
            <option key={t.section} value={t.section}>
              {t.section} · {t.title.en} ({t.chains.filter((c) => done[c.id]).length}/{t.chains.length})
            </option>
          ))}
        </select>
        <select
          className="max-w-full rounded-lg border bg-white px-2.5 py-2 text-[13px]"
          style={{ borderColor: "var(--harrow-line)" }}
          value={chainIdx}
          onChange={(e) => { setChainIdx(Number(e.target.value)); setRevealed(1); }}
          aria-label="Choose a chain"
          disabled={!theme}
        >
          {(theme?.chains || []).map((c, i) => (
            <option key={c.id} value={i}>{c.title.en}{done[c.id] ? " ✓" : ""}</option>
          ))}
        </select>
        <span className="text-[12px]" style={{ color: "var(--harrow-muted)" }}>
          {visibleThemes.length} topics · {visibleThemes.reduce((n, t) => n + t.chains.length, 0)} chains ·{" "}
          {visibleThemes.reduce((n, t) => n + t.chains.filter((c) => done[c.id]).length, 0)} explored
        </span>
      </div>

      {theme && chain && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_340px]">
          <div id="chainpanel" style={{ scrollMarginTop: 80 }}>
            <div className="card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <GitBranch size={16} style={{ color: "var(--harrow-gold)" }} />
                  <b className="text-[15px]">{theme.section} · {theme.title.en} <Zh>{theme.title.zh}</Zh></b>
                </div>
              </div>
              <h3 className="mt-2 text-xl font-extrabold" style={{ color: "var(--ink)" }}>
                {chain.title.en} <Zh><span className="text-[0.7em] font-bold" style={{ color: "var(--harrow-gold)" }}>{chain.title.zh}</span></Zh>
              </h3>
              <div className="mt-1.5">
                {chain.tags.map((t) => <span key={t} className="chip yr">{t}</span>)}
              </div>

              {/* 步骤链 */}
              <div className="mt-4 space-y-0">
                {chain.steps.map((st, i) => {
                  if (i >= revealed) return null;
                  return (
                    <div key={i} className="fade-in flex gap-3">
                      <div className="flex flex-col items-center">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-white"
                          style={{ background: STEP_COLORS[i % STEP_COLORS.length] }}>
                          {i + 1}
                        </span>
                        {i < revealed - 1 && i < chain.steps.length - 1 && (
                          <span className="my-0.5 w-0.5 flex-1" style={{ background: "#e3dac8" }} />
                        )}
                      </div>
                      <div className="mb-3 flex-1 rounded-xl border p-3.5 text-[13.5px] leading-relaxed"
                        style={{ borderColor: "var(--harrow-line)", background: `color-mix(in srgb, ${STEP_COLORS[i % STEP_COLORS.length]} 6%, #fff)` }}>
                        <Terms text={st.en} />
                        <Zh><div className="mt-1 text-[12.5px]" style={{ color: "var(--harrow-muted)" }}>{st.zh}</div></Zh>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 操作区 */}
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3" style={{ borderColor: "var(--harrow-line)" }}>
                {!allRevealed ? (
                  <button className="btn navy" onClick={() => setRevealed((r) => Math.min(r + 1, chain.steps.length))}>
                    Reveal next link <Zh>展开下一步</Zh>
                  </button>
                ) : (
                  <>
                    <span className="flex items-center gap-1.5 text-[13.5px] font-bold" style={{ color: "var(--harrow-green)" }}>
                      <CheckCircle2 size={16} /> Chain complete <Zh>链条完成</Zh>
                    </span>
                    <span className="rounded-full border px-3 py-1 text-[12px] font-semibold"
                      style={{ borderColor: "var(--harrow-green)", color: "var(--harrow-green)", background: "var(--tint-green)" }}>
                      ✓ Recorded <Zh>已自动记录</Zh>
                    </span>
                    <button className="btn ghost" onClick={nextChain}>
                      Next chain <Zh>下一条链</Zh> <ChevronRight size={15} />
                    </button>
                    <button className="btn ghost" onClick={() => setRevealed(1)}>
                      <RotateCcw size={13} /> Start again
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* 图示区 */}
          <div className="self-start lg:sticky lg:top-[74px]">
            <Diagram spec={chain.diagram} state={lastState} hideToggle />
          </div>
        </div>
      )}

      <p className="mt-4 text-center text-xs" style={{ color: "var(--harrow-muted)" }}>
        <GitBranch size={12} style={{ display: "inline", verticalAlign: "-2px" }} /> Chains of reasoning are the skeleton of AO3 analysis marks: cause → development → effect. Read the prompt, reveal link by link, then retell the chain.
        <span className="zh"> 已探索进度保存在本机。</span>
      </p>
    </div>
  );
}
