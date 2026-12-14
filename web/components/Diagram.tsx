"use client";

import { useState } from "react";

const AXIS = { stroke: "#a99d84", strokeWidth: 1.2 };
const CURVE = { stroke: "#1c2e3f", strokeWidth: 2.6, fill: "none" };
const CURVE2 = { stroke: "#2b5f8a", strokeWidth: 2.2, fill: "none" };
const DASH = { stroke: "#7d2333", strokeWidth: 1.8, strokeDasharray: "5 4", fill: "none" };

function Grid() {
  const lines = [];
  for (let x = 60; x <= 340; x += 40) lines.push(<line key={`gx${x}`} x1={x} y1={12} x2={x} y2={210} stroke="#e8e0cc" strokeWidth={0.7} />);
  for (let y = 40; y <= 200; y += 40) lines.push(<line key={`gy${y}`} x1={40} y1={y} x2={340} y2={y} stroke="#e8e0cc" strokeWidth={0.7} />);
  return <g>{lines}</g>;
}

function Axis() {
  return (
    <g>
      <line x1="40" y1="210" x2="342" y2="210" {...AXIS} markerEnd="url(#axisArr)" />
      <line x1="40" y1="210" x2="40" y2="10" {...AXIS} markerEnd="url(#axisArr)" />
      <defs>
        <marker id="axisArr" markerWidth="7" markerHeight="7" refX="5.5" refY="3" orient="auto">
          <path d="M0,0 L6.5,3 L0,6 Z" fill="#a99d84" />
        </marker>
      </defs>
    </g>
  );
}

function Lbl({ x, y, children, size = 11, fill = "#4a4438" }: any) {
  return <text x={x} y={y} fontSize={size} fill={fill} fontFamily="Geist Sans, sans-serif">{children}</text>;
}

function Shade({ points, color = "#b4893c", opacity = 0.15 }: any) {
  return <polygon points={points} fill={color} opacity={opacity} />;
}
function Dot({ x, y, color, r = 5 }: any) {
  return <circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth={1.5} />;
}
function Arrow({ x1, y1, x2, y2, color = "#2e7d4f" }: any) {
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={2} markerEnd="url(#arr)" />
      <defs>
        <marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L7,3 L0,6 Z" fill={color} />
        </marker>
      </defs>
    </g>
  );
}

/* ---------------- 各图型 ---------------- */

function PPF({ state }: any) {
  const d =
    state === "out" ? "M40,205 Q190,95 315,75"
    : state === "in" ? "M40,178 Q168,44 285,12"
    : "M40,190 Q180,60 300,30";
  return (
    <svg viewBox="0 0 360 235">
      <Grid /><Axis />
      <Shade points="60,55 342,12 342,210 60,210" color="#b4893c" opacity={0.05} />
      <path d={d} {...CURVE} />
      {state === "out" && <path d="M40,190 Q180,60 300,30" {...DASH} opacity=".5" />}
      {state === "in" && <path d="M40,190 Q180,60 300,30" {...DASH} opacity=".5" />}
      <Dot x={178} y={118} color="#2e7d4f" /><Lbl x={186} y={112}>A 充分就业</Lbl>
      <Dot x={98} y={163} color="#b4893c" /><Lbl x={70} y={156}>B 资源闲置</Lbl>
      <Dot x={230} y={52} color="#7d2333" /><Lbl x={238} y={50}>C 不可得</Lbl>
      <Lbl x={150} y={228}>Good X 消费品</Lbl>
      <Lbl x={4} y={14}>Good Y</Lbl>
    </svg>
  );
}

function ADAS({ state }: any) {
  const ad1 = "M60,190 L300,50";
  const ad2 = "M60,165 L300,25";
  const as = "M70,20 Q180,80 320,178";
  return (
    <svg viewBox="0 0 360 235">
      <Grid /><Axis />
      <path d={as} {...CURVE2} />
      <path d={ad1} {...CURVE} />
      {state === "ad_right" && <><path d={ad2} {...DASH} /><Arrow x1={210} y1={120} x2={245} y2={96} color="#7d2333" /></>}
      {state === "cost_push" && <><path d="M70,40 Q180,100 320,198" {...DASH} /><Arrow x1={200} y1={90} x2={200} y2={60} color="#7d2333" /></>}
      <Lbl x={255} y={40}>AD</Lbl>
      <Lbl x={290} y={175}>AS</Lbl>
      <Lbl x={160} y={228}>Real output 产出</Lbl>
      <Lbl x={4} y={14}>物价 P</Lbl>
    </svg>
  );
}

function LRAS({ state }: any) {
  return (
    <svg viewBox="0 0 360 235">
      <line x1="40" y1="210" x2="340" y2="210" {...AXIS} />
      <line x1="40" y1="210" x2="40" y2="12" {...AXIS} />
      {state === "classical" ? (
        <>
          <line x1="230" y1="25" x2="230" y2="210" {...CURVE} />
          <Lbl x={238} y={30}>古典 LRAS（垂直）</Lbl>
        </>
      ) : (
        <>
          <path d="M55,25 L215,25 Q245,25 245,60 L245,210" {...CURVE} />
          <Lbl x={70} y={40}>凯恩斯 LRAS（L 形）</Lbl>
          <Lbl x={60} y={90} fill="#7d2333">产能内供给弹性 →</Lbl>
        </>
      )}
      <Lbl x={160} y={228}>产出 Y</Lbl>
      <Lbl x={4} y={14}>物价 P</Lbl>
    </svg>
  );
}

function Phillips() {
  return (
    <svg viewBox="0 0 360 235">
      <line x1="40" y1="210" x2="340" y2="210" {...AXIS} />
      <line x1="40" y1="210" x2="40" y2="12" {...AXIS} />
      <path d="M70,40 Q200,110 320,200" {...CURVE} />
      <Lbl x={150} y={228}>失业率 U</Lbl>
      <Lbl x={4} y={14}>通胀 π</Lbl>
      <Lbl x={110} y={80} fill="#7d2333">短期菲利普斯曲线</Lbl>
      <Dot x={180} y={132} color="#b4893c" />
    </svg>
  );
}

function JCurve() {
  return (
    <svg viewBox="0 0 360 235">
      <line x1="40" y1="210" x2="340" y2="210" {...AXIS} />
      <line x1="40" y1="210" x2="40" y2="12" {...AXIS} />
      <path d="M60,190 Q110,120 140,125 Q170,130 185,90 Q200,50 300,40" {...CURVE} />
      <Lbl x={150} y={228}>时间 Time</Lbl>
      <Lbl x={4} y={14}>经常账户 Balance</Lbl>
      <line x1="60" y1="190" x2="340" y2="190" stroke="#2e7d4f" strokeWidth={1.2} strokeDasharray="4 4" />
      <Lbl x={80} y={205} fill="#2e7d4f">贬值后：先恶化…</Lbl>
      <Lbl x={200} y={65} fill="#7d2333">…后改善</Lbl>
    </svg>
  );
}

function Laffer() {
  return (
    <svg viewBox="0 0 360 235">
      <line x1="40" y1="210" x2="340" y2="210" {...AXIS} />
      <line x1="40" y1="210" x2="40" y2="12" {...AXIS} />
      <path d="M45,205 Q190,15 335,205" {...CURVE} />
      <Dot x={190} y={110} color="#7d2333" />
      <line x1="190" y1="110" x2="190" y2="210" stroke="#a99d84" strokeWidth={1} strokeDasharray="4 4" />
      <Lbl x={160} y={228}>税率 Tax rate</Lbl>
      <Lbl x={4} y={14}>税收收入 Revenue</Lbl>
      <Lbl x={200} y={105} fill="#7d2333">顶点</Lbl>
      <Lbl x={230} y={60} fill="#2e7d4f">税基侵蚀区</Lbl>
    </svg>
  );
}

function Lorenz() {
  return (
    <svg viewBox="0 0 360 235">
      <Grid /><Axis />
      <line x1="40" y1="210" x2="340" y2="12" stroke="#2b5f8a" strokeWidth={1.6} strokeDasharray="6 5" />
      <path d="M40,210 Q200,190 340,12" {...CURVE} />
      <path d="M40,210 Q200,190 340,12 L340,210 Z" fill="#b4893c" opacity=".14" />
      <Lbl x={120} y={228}>人口累计 %</Lbl>
      <Lbl x={4} y={14}>收入 %</Lbl>
      <Lbl x={250} y={80} fill="#2b5f8a">45° 平等线</Lbl>
      <Lbl x={130} y={170} fill="#8a6a1f">基尼 = 阴影/三角</Lbl>
    </svg>
  );
}

function Market({ kind, state }: any) {
  const s1 = "M60,60 L300,190";   // 供给
  const s2 = "M60,90 L300,220";   // 供给左移(税)
  const s3 = "M60,30 L300,160";   // 供给右移(补贴)
  const d1 = "M60,190 L300,60";   // 需求
  const d2 = "M60,165 L300,35";   // 需求右移
  const sx = kind === "supply" ? s1 : s1;
  return (
    <svg viewBox="0 0 360 235">
      <Grid /><Axis />
      {(kind === "demand" || kind === "equilibrium") && <path d={d1} {...CURVE} />}
      {(kind === "supply" || kind === "equilibrium") && <path d={sx} {...CURVE2} />}
      {kind === "equilibrium" && (
        <>
          <Dot x={180} y={125} color="#2e7d4f" />
          <line x1="180" y1="125" x2="180" y2="210" stroke="#a99d84" strokeWidth={1} strokeDasharray="3 4" />
          <line x1="40" y1="125" x2="180" y2="125" stroke="#a99d84" strokeWidth={1} strokeDasharray="3 4" />
          <Lbl x={186} y={120} fill="#2e7d4f">均衡 E</Lbl>
        </>
      )}
      {kind === "demand" && state === "shift_right" && <><path d={d2} {...DASH} /><Arrow x1={220} y1={100} x2={255} y2={75} /></>}
      {kind === "supply" && state === "shift_left" && <><path d={s2} {...DASH} /><Arrow x1={150} y1={150} x2={150} y2={120} color="#7d2333" /></>}
      {kind === "supply" && state === "shift_right" && <><path d={s3} {...DASH} /><Arrow x1={150} y1={150} x2={150} y2={178} /></>}
      <Lbl x={160} y={228}>数量 Q</Lbl>
      <Lbl x={4} y={14}>价格 P</Lbl>
      <Lbl x={270} y={55}>{kind === "supply" ? "S 供给" : "D 需求"}</Lbl>
    </svg>
  );
}

function Externality({ state }: any) {
  const neg = state !== "positive";
  const d = "M60,60 L300,190";
  return (
    <svg viewBox="0 0 360 235">
      <line x1="40" y1="210" x2="340" y2="210" {...AXIS} />
      <line x1="40" y1="210" x2="40" y2="12" {...AXIS} />
      {neg ? (
        <>
          <path d="M60,170 L300,40" {...CURVE} stroke="#8a6a1f" />
          <path d={d} {...CURVE2} />
          <path d="M60,95 L300,225" {...DASH} />
          <Shade points="120,105 165,95 170,135 125,145" color="#7d2333" opacity={0.14} />
          <Lbl x={215} y={105} fill="#7d2333">MSC 社会成本</Lbl>
          <Lbl x={250} y={205} fill="#2b5f8a">MPC 私人成本</Lbl>
          <Lbl x={60} y={55} fill="#8a6a1f">D=MSB 需求</Lbl>
          <Lbl x={105} y={125} fill="#7d2333" size={10}>福利损失</Lbl>
        </>
      ) : (
        <>
          <path d="M60,60 L300,190" {...CURVE} />
          <path d="M60,25 L300,155" {...DASH} />
          <Lbl x={205} y={60} fill="#2e7d4f">MSB 社会收益</Lbl>
          <Lbl x={255} y={205} fill="#2b5f8a">MPB 私人收益</Lbl>
        </>
      )}
      <Lbl x={160} y={228}>数量 Q</Lbl>
      <Lbl x={4} y={14}>价格 P</Lbl>
    </svg>
  );
}

function Tariff() {
  return (
    <svg viewBox="0 0 360 235">
      <line x1="40" y1="210" x2="340" y2="210" {...AXIS} />
      <line x1="40" y1="210" x2="40" y2="12" {...AXIS} />
      <line x1="40" y1="120" x2="340" y2="120" stroke="#a99d84" strokeWidth={1.2} strokeDasharray="5 4" />
      <line x1="40" y1="155" x2="340" y2="155" stroke="#b4893c" strokeWidth={1.8} />
      <path d="M60,60 L300,190" {...CURVE2} />
      <path d="M60,190 L300,60" {...CURVE} />
      <Lbl x={345} y={125} fill="#a99d84">世界价</Lbl>
      <Lbl x={345} y={158} fill="#8a6a1f">世界价+关税</Lbl>
      <Lbl x={160} y={228}>数量 Q</Lbl>
      <Lbl x={4} y={14}>价格 P</Lbl>
      <Shade points="118,120 228,120 228,155 118,155" color="#b4893c" opacity={0.18} />
      <Lbl x={140} y={142} fill="#8a6a1f" size={10}>关税收入</Lbl>
      <Lbl x={80} y={100} fill="#7d2333">进口减少</Lbl>
    </svg>
  );
}

function PriceControl({ state }: any) {
  const d = "M60,190 L300,60";
  const s = "M60,60 L300,190";
  const pcY = state === "min_price" ? 90 : 160;
  return (
    <svg viewBox="0 0 360 235">
      <Grid /><Axis />
      <path d={d} {...CURVE} />
      <path d={s} {...CURVE2} />
      <line x1="40" y1={pcY} x2="340" y2={pcY} stroke="#7d2333" strokeWidth={2} strokeDasharray="6 4" />
      {state === "min_price" && <Shade points="170,90 235,90 225,115 180,115" color="#2e7d4f" opacity={0.12} />}
      {state === "max_price" && <Shade points="118,160 248,160 243,175 123,175" color="#2b5f8a" opacity={0.12} />}
      <Lbl x={246} y={pcY - 6} fill="#7d2333">{state === "min_price" ? "最低限价" : "最高限价"}</Lbl>
      <Lbl x={195} y={pcY + 22} fill="#2e7d4f" size={10}>{state === "min_price" ? "过剩 surplus" : "短缺 shortage"}</Lbl>
      <Lbl x={120} y={228}>数量 Q</Lbl>
      <Lbl x={4} y={14}>价格 P</Lbl>
    </svg>
  );
}

function Costs() {
  return (
    <svg viewBox="0 0 360 235">
      <line x1="40" y1="210" x2="340" y2="210" {...AXIS} />
      <line x1="40" y1="210" x2="40" y2="12" {...AXIS} />
      <path d="M60,60 Q150,120 170,150 Q200,180 320,205" {...CURVE2} />
      <path d="M60,110 Q180,50 320,160" {...CURVE} />
      <Lbl x={210} y={200} fill="#2b5f8a">AC</Lbl>
      <Lbl x={270} y={120} fill="#7d2333">MC</Lbl>
      <Dot x={165} y={150} color="#b4893c" r={4} />
      <Lbl x={120} y={228}>产量 Q</Lbl>
      <Lbl x={4} y={14}>成本</Lbl>
      <Lbl x={110} y={140} fill="#8a6a1f">MC=AC 最低点</Lbl>
    </svg>
  );
}

function Generic({ spec }: any) {
  return (
    <svg viewBox="0 0 360 235">
      <line x1="40" y1="210" x2="340" y2="210" {...AXIS} />
      <line x1="40" y1="210" x2="40" y2="12" {...AXIS} />
      <path d="M60,190 Q180,60 300,30" {...CURVE} opacity=".55" />
      <path d="M60,60 Q180,190 300,205" {...CURVE2} opacity=".55" />
      <Lbl x={130} y={228}>（示意图 · 正式版为精确图示）</Lbl>
      <Lbl x={4} y={14}>{spec?.type || ""}</Lbl>
    </svg>
  );
}

export default function Diagram({ spec, state: extState, hideToggle }: { spec: any; state?: string; hideToggle?: boolean }) {
  const states: string[] = spec?.states || [];
  const [state, setState] = useState(states[0] || "base");
  const active = extState !== undefined ? extState : state;
  if (!spec) return null;

  const render = () => {
    switch (spec.type) {
      case "ppf": return <PPF state={active} />;
      case "adas": return <ADAS state={active} />;
      case "lras": return <LRAS state={active} />;
      case "phillips": return <Phillips />;
      case "jcurve": return <JCurve />;
      case "laffer": return <Laffer />;
      case "lorenz": return <Lorenz />;
      case "demand":
      case "supply":
      case "equilibrium": return <Market kind={spec.type} state={active} />;
      case "externality": return <Externality state={active} />;
      case "tariff": return <Tariff />;
      case "price-control": return <PriceControl state={active} />;
      case "costs": return <Costs />;
      default: return <Generic spec={spec} />;
    }
  };

  return (
    <div className="rounded-2xl border p-4" style={{ borderColor: "var(--harrow-line)", background: "linear-gradient(135deg,#fff,#fbf8f0)" }}>
      <div className="mx-auto max-w-[380px]">{render()}</div>
      {states.length > 1 && !hideToggle && (
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {states.map((st) => (
            <button
              key={st}
              className={"btn ghost text-xs" + (st === active ? " on" : "")}
              style={st === active ? { background: "var(--harrow-navy)", color: "#fff" } : {}}
              onClick={() => setState(st)}
            >
              {st === "base" ? "基准 Base" : st.replace(/_/g, " ")}
            </button>
          ))}
        </div>
      )}
      {spec.caption && (
        <p className="mt-2 text-center text-xs" style={{ color: "var(--harrow-muted)" }}>
          {spec.caption.en} <span className="zh">{spec.caption.zh}</span>
        </p>
      )}
    </div>
  );
}
