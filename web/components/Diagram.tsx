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
      <Dot x={178} y={118} color="#2e7d4f" /><Lbl x={186} y={112}>A full employment</Lbl>
      <Dot x={98} y={163} color="#b4893c" /><Lbl x={70} y={156}>B unemployed resources</Lbl>
      <Dot x={230} y={52} color="#7d2333" /><Lbl x={238} y={50}>C unobtainable</Lbl>
      <Lbl x={150} y={228}>Good X</Lbl>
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
      <Lbl x={160} y={228}>Real output</Lbl>
      <Lbl x={4} y={14}>Price P</Lbl>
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
          <Lbl x={238} y={30}>Classical LRAS (vertical)</Lbl>
        </>
      ) : (
        <>
          <path d="M55,25 L215,25 Q245,25 245,60 L245,210" {...CURVE} />
          <Lbl x={70} y={40}>Keynesian LRAS (L-shape)</Lbl>
          <Lbl x={60} y={90} fill="#7d2333">Spare capacity: elastic supply →</Lbl>
        </>
      )}
      <Lbl x={160} y={228}>Output Y</Lbl>
      <Lbl x={4} y={14}>Price P</Lbl>
    </svg>
  );
}

function Phillips() {
  return (
    <svg viewBox="0 0 360 235">
      <line x1="40" y1="210" x2="340" y2="210" {...AXIS} />
      <line x1="40" y1="210" x2="40" y2="12" {...AXIS} />
      <path d="M70,40 Q200,110 320,200" {...CURVE} />
      <Lbl x={150} y={228}>Unemployment U</Lbl>
      <Lbl x={4} y={14}>Inflation π</Lbl>
      <Lbl x={110} y={80} fill="#7d2333">Short-run Phillips curve</Lbl>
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
      <Lbl x={150} y={228}>Time</Lbl>
      <Lbl x={4} y={14}>Current account</Lbl>
      <line x1="60" y1="190" x2="340" y2="190" stroke="#2e7d4f" strokeWidth={1.2} strokeDasharray="4 4" />
      <Lbl x={80} y={205} fill="#2e7d4f">After depreciation: worsens first…</Lbl>
      <Lbl x={200} y={65} fill="#7d2333">…then improves</Lbl>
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
      <Lbl x={160} y={228}>Tax rate</Lbl>
      <Lbl x={4} y={14}>Tax revenue</Lbl>
      <Lbl x={200} y={105} fill="#7d2333">Peak</Lbl>
      <Lbl x={230} y={60} fill="#2e7d4f">Tax-base erosion</Lbl>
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
      <Lbl x={120} y={228}>Cumulative population %</Lbl>
      <Lbl x={4} y={14}>Income %</Lbl>
      <Lbl x={250} y={80} fill="#2b5f8a">45° line of equality</Lbl>
      <Lbl x={130} y={170} fill="#8a6a1f">Gini = shaded / triangle</Lbl>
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
          <Lbl x={186} y={120} fill="#2e7d4f">Equilibrium E</Lbl>
        </>
      )}
      {kind === "demand" && state === "shift_right" && <><path d={d2} {...DASH} /><Arrow x1={220} y1={100} x2={255} y2={75} /></>}
      {kind === "supply" && state === "shift_left" && <><path d={s2} {...DASH} /><Arrow x1={150} y1={150} x2={150} y2={120} color="#7d2333" /></>}
      {kind === "supply" && state === "shift_right" && <><path d={s3} {...DASH} /><Arrow x1={150} y1={150} x2={150} y2={178} /></>}
      <Lbl x={160} y={228}>Quantity Q</Lbl>
      <Lbl x={4} y={14}>Price P</Lbl>
      <Lbl x={270} y={55}>{kind === "supply" ? "S (supply)" : "D (demand)"}</Lbl>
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
          <Lbl x={215} y={105} fill="#7d2333">MSC (social cost)</Lbl>
          <Lbl x={250} y={205} fill="#2b5f8a">MPC (private cost)</Lbl>
          <Lbl x={60} y={55} fill="#8a6a1f">D = MSB (demand)</Lbl>
          <Lbl x={105} y={125} fill="#7d2333" size={10}>Welfare loss</Lbl>
        </>
      ) : (
        <>
          <path d="M60,60 L300,190" {...CURVE} />
          <path d="M60,25 L300,155" {...DASH} />
          <Lbl x={205} y={60} fill="#2e7d4f">MSB (social benefit)</Lbl>
          <Lbl x={255} y={205} fill="#2b5f8a">MPB (private benefit)</Lbl>
        </>
      )}
      <Lbl x={160} y={228}>Quantity Q</Lbl>
      <Lbl x={4} y={14}>Price P</Lbl>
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
      <Lbl x={345} y={125} fill="#a99d84">World price</Lbl>
      <Lbl x={345} y={158} fill="#8a6a1f">World price + tariff</Lbl>
      <Lbl x={160} y={228}>Quantity Q</Lbl>
      <Lbl x={4} y={14}>Price P</Lbl>
      <Shade points="118,120 228,120 228,155 118,155" color="#b4893c" opacity={0.18} />
      <Lbl x={140} y={142} fill="#8a6a1f" size={10}>Tariff revenue</Lbl>
      <Lbl x={80} y={100} fill="#7d2333">Imports fall</Lbl>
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
      <Lbl x={246} y={pcY - 6} fill="#7d2333">{state === "min_price" ? "Minimum price" : "Maximum price"}</Lbl>
      <Lbl x={195} y={pcY + 22} fill="#2e7d4f" size={10}>{state === "min_price" ? "Surplus" : "Shortage"}</Lbl>
      <Lbl x={120} y={228}>Quantity Q</Lbl>
      <Lbl x={4} y={14}>Price P</Lbl>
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
      <Lbl x={120} y={228}>Quantity Q</Lbl>
      <Lbl x={4} y={14}>Cost</Lbl>
      <Lbl x={110} y={140} fill="#8a6a1f">MC = AC (min AC)</Lbl>
    </svg>
  );
}


/* ---------------- 补充图型（P0-1：labour / structures / min-wage / output-gap / circular-flow / trade / development / growth） ---------------- */

function Labour({ state }: any) {
  return (
    <svg viewBox="0 0 360 235">
      <Grid /><Axis />
      <path d="M60,50 L320,190" {...CURVE} />
      <path d="M60,190 L320,50" {...CURVE2} />
      <Dot x={190} y={120} color="#2e7d4f" />
      <line x1="190" y1="120" x2="190" y2="210" stroke="#a99d84" strokeWidth={1} strokeDasharray="3 4" />
      <line x1="40" y1="120" x2="190" y2="120" stroke="#a99d84" strokeWidth={1} strokeDasharray="3 4" />
      <Lbl x={196} y={114} fill="#2e7d4f" size={10}>Equilibrium E</Lbl>
      <Lbl x={250} y={198} fill="#2b5f8a">S_L (labour supply)</Lbl>
      <Lbl x={64} y={44} fill="#1c2e3f">D_L (labour demand)</Lbl>
      <Lbl x={155} y={228} size={10}>Employment Q</Lbl>
      <Lbl x={4} y={14} size={10}>Wage W</Lbl>
    </svg>
  );
}

function Structures({ state }: any) {
  const leftDim = state === "monopoly" ? 0.35 : 1;
  const rightDim = state === "perfect_competition" ? 0.35 : 1;
  return (
    <svg viewBox="0 0 360 235">
      {/* 左：完全竞争 */}
      <g opacity={leftDim}>
        <line x1="20" y1="205" x2="170" y2="205" {...AXIS} />
        <line x1="20" y1="205" x2="20" y2="28" {...AXIS} />
        <line x1="20" y1="118" x2="162" y2="118" {...CURVE2} />
        <path d="M25,175 Q70,95 155,160" {...CURVE} />
        <path d="M30,190 Q85,150 105,115 Q130,75 160,58" {...CURVE2} />
        <Lbl x={24} y={112} size={8} fill="#2b5f8a">P=AR=MR</Lbl>
        <Lbl x={112} y={72} size={8} fill="#2b5f8a">MC</Lbl>
        <Lbl x={128} y={172} size={8} fill="#1c2e3f">AC</Lbl>
        <Lbl x={20} y={18} size={10} fill="#2e7d4f">Perfect competition</Lbl>
      </g>
      {/* 右：垄断 */}
      <g opacity={rightDim}>
        <line x1="190" y1="205" x2="350" y2="205" {...AXIS} />
        <line x1="190" y1="205" x2="190" y2="28" {...AXIS} />
        <path d="M200,70 L345,165" {...CURVE} />
        <path d="M200,70 L300,205" {...CURVE2} />
        <path d="M205,195 Q250,160 268,120 Q288,82 335,78" {...DASH} />
        <line x1="252" y1="128" x2="252" y2="205" stroke="#a99d84" strokeWidth={1} strokeDasharray="3 4" />
        <line x1="190" y1="128" x2="252" y2="128" stroke="#a99d84" strokeWidth={1} strokeDasharray="3 4" />
        <Dot x={252} y={128} color="#2e7d4f" r={3.5} />
        <Lbl x={258} y={122} size={8} fill="#2e7d4f">MC=MR</Lbl>
        <Lbl x={300} y={162} size={8} fill="#1c2e3f">AR</Lbl>
        <Lbl x={286} y={198} size={8} fill="#2b5f8a">MR</Lbl>
        <Lbl x={192} y={18} size={10} fill="#7d2333">Monopoly</Lbl>
      </g>
    </svg>
  );
}

function MinWage({ state }: any) {
  const mono = state === "monopsony";
  return (
    <svg viewBox="0 0 360 235">
      <Grid /><Axis />
      <path d="M60,50 L320,190" {...CURVE} />
      <path d="M60,190 L320,50" {...CURVE2} />
      {mono ? (
        <>
          <path d="M60,215 L300,32" {...DASH} />
          <line x1="40" y1="118" x2="340" y2="118" stroke="#2e7d4f" strokeWidth={1.8} strokeDasharray="6 4" />
          <Dot x={190} y={120} color="#2e7d4f" r={4} />
          <Lbl x={248} y={112} size={8} fill="#2e7d4f">Minimum wage</Lbl>
          <Lbl x={70} y={210} size={8} fill="#7d2333">MCL</Lbl>
          <Lbl x={120} y={132} size={8} fill="#1c2e3f">Monopsony: minimum wage raises pay with little job loss</Lbl>
        </>
      ) : (
        <>
          <line x1="40" y1="85" x2="340" y2="85" stroke="#7d2333" strokeWidth={2} strokeDasharray="6 4" />
          <Shade points="125,85 255,85 250,104 130,104" color="#7d2333" opacity={0.12} />
          <Dot x={190} y={120} color="#2e7d4f" r={4} />
          <Lbl x={262} y={80} size={8} fill="#7d2333">Minimum wage</Lbl>
          <Lbl x={150} y={80} size={8} fill="#7d2333">Unemployment</Lbl>
        </>
      )}
      <Lbl x={230} y={200} size={8} fill="#2b5f8a">S (labour supply)</Lbl>
      <Lbl x={64} y={44} size={8} fill="#1c2e3f">D (labour demand)</Lbl>
      <Lbl x={155} y={228} size={10}>Employment Q</Lbl>
      <Lbl x={4} y={14} size={10}>Wage W</Lbl>
    </svg>
  );
}

function OutputGap() {
  return (
    <svg viewBox="0 0 360 235">
      <Grid /><Axis />
      <path d="M60,55 L330,195" {...CURVE} />
      <path d="M60,200 L330,60" {...CURVE2} />
      <line x1="260" y1="30" x2="260" y2="205" {...DASH} />
      <Shade points="200,182 260,182 260,200 200,200" color="#7d2333" opacity={0.13} />
      <line x1="200" y1="127" x2="200" y2="210" stroke="#a99d84" strokeWidth={1} strokeDasharray="3 4" />
      <Dot x={200} y={127} color="#2e7d4f" r={4} />
      <Lbl x={203} y={122} size={8} fill="#2e7d4f">Actual output</Lbl>
      <Lbl x={232} y={26} size={9} fill="#7d2333">Potential output</Lbl>
      <Lbl x={202} y={176} size={8} fill="#7d2333">Negative output gap</Lbl>
      <Lbl x={290} y={60} size={8} fill="#2b5f8a">SRAS</Lbl>
      <Lbl x={270} y={200} size={8} fill="#1c2e3f">AD</Lbl>
      <Lbl x={150} y={228} size={10}>Output Y</Lbl>
      <Lbl x={4} y={14} size={10}>Price P</Lbl>
    </svg>
  );
}

function CircularFlow() {
  return (
    <svg viewBox="0 0 360 235">
      <rect x="12" y="70" width="90" height="54" rx="10" fill="#eef7f0" stroke="#2e7d4f" strokeWidth="1.5" />
      <rect x="258" y="70" width="90" height="54" rx="10" fill="#eef2f6" stroke="#2b5f8a" strokeWidth="1.5" />
      <Lbl x={22} y={101} size={9} fill="#2e7d4f">Households</Lbl>
      <Lbl x={272} y={101} size={9} fill="#2b5f8a">Firms</Lbl>
      {/* 上半：要素 / 收入 */}
      <Arrow x1={104} y1={80} x2={256} y2={80} color="#2e7d4f" />
      <Lbl x={136} y={73} size={8} fill="#2e7d4f">Factor services</Lbl>
      <Arrow x1={256} y1={94} x2={104} y2={94} color="#2b5f8a" />
      <Lbl x={150} y={110} size={8} fill="#2b5f8a">Income</Lbl>
      {/* 下半：支出 / 商品 */}
      <Arrow x1={104} y1={132} x2={256} y2={132} color="#b4893c" />
      <Lbl x={148} y={128} size={8} fill="#b4893c">Spending</Lbl>
      <Arrow x1={256} y1={148} x2={104} y2={148} color="#7d2333" />
      <Lbl x={148} y={162} size={8} fill="#7d2333">Goods &amp; services</Lbl>
      {/* 注入 / 漏出 */}
      <Arrow x1={62} y1={206} x2={62} y2={128} color="#2e7d4f" />
      <Lbl x={18} y={220} size={8} fill="#2e7d4f">Injections I+G+X</Lbl>
      <Arrow x1={122} y1={128} x2={122} y2={206} color="#7d2333" />
      <Lbl x={128} y={220} size={8} fill="#7d2333">Withdrawals S+T+M</Lbl>
      <Lbl x={244} y={220} size={8} fill="#6b6355">Circular flow</Lbl>
    </svg>
  );
}

function Trade({ state }: any) {
  const after = state === "globalised";
  return (
    <svg viewBox="0 0 360 235">
      <Grid /><Axis />
      <path d="M60,190 Q190,80 310,40" {...CURVE} />
      <Dot x={200} y={112} color="#2e7d4f" r={4} />
      {after && (
        <>
          <Dot x={262} y={78} color="#b4893c" r={4.5} />
          <Arrow x1={206} y1={108} x2={256} y2={82} color="#b4893c" />
          <Lbl x={268} y={78} size={9} fill="#b4893c">Consumption with trade (outside PPF)</Lbl>
        </>
      )}
      {!after && <Lbl x={208} y={104} size={9} fill="#2e7d4f">Autarky: consumption on PPF</Lbl>}
      <Lbl x={200} y={62} size={9} fill="#1c2e3f">PPF</Lbl>
      <Lbl x={295} y={228} size={10}>Good X</Lbl>
      <Lbl x={4} y={14} size={10}>Good Y</Lbl>
    </svg>
  );
}

function Development() {
  return (
    <svg viewBox="0 0 360 235">
      <Grid /><Axis />
      <path d="M60,200 Q180,70 330,52" {...CURVE} />
      <Dot x={210} y={140} color="#2b5f8a" r={4} />
      <Dot x={222} y={98} color="#7d2333" r={4} />
      <Dot x={120} y={172} color="#2e7d4f" r={4} />
      <Lbl x={60} y={40} size={9} fill="#1c2e3f">HDI rises with income, then flattens</Lbl>
      <Lbl x={240} y={222} size={10}>GDP per capita</Lbl>
      <Lbl x={4} y={14} size={10}>HDI</Lbl>
      <Lbl x={232} y={150} size={8} fill="#2b5f8a">Same income · different HDI</Lbl>
    </svg>
  );
}

function Growth({ state }: any) {
  const organic = state !== "merger";
  return (
    <svg viewBox="0 0 360 235">
      <Grid /><Axis />
      <path d="M50,200 Q180,190 330,60" {...CURVE} opacity={organic ? 1 : 0.4} />
      <path d="M50,200 L200,150 L205,95 L330,60" {...CURVE2} opacity={organic ? 0.4 : 1} />
      <line x1="202" y1="150" x2="202" y2="95" {...DASH} />
      <Lbl x={210} y={90} size={9} fill="#7d2333">Merger</Lbl>
      <Lbl x={228} y={70} size={9} fill="#2b5f8a">Organic growth</Lbl>
      <Lbl x={270} y={228} size={10}>Time</Lbl>
      <Lbl x={4} y={14} size={10}>Size</Lbl>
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
      <Lbl x={130} y={228}>Generic diagram</Lbl>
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
    const type = String(spec.type || "").replace(/_/g, "-");
    switch (type) {
      case "ppf": return <PPF state={active} />;
      case "adas": return <ADAS state={active} />;
      case "lras": return <LRAS state={active} />;
      case "phillips": return <Phillips />;
      case "jcurve": return <JCurve />;
      case "laffer": return <Laffer />;
      case "lorenz": return <Lorenz />;
      case "demand":
      case "supply":
      case "equilibrium": return <Market kind={type} state={active} />;
      case "externality": return <Externality state={active} />;
      case "tariff": return <Tariff />;
      case "price-control": return <PriceControl state={active} />;
      case "costs": return <Costs />;
      case "labour": return <Labour state={active} />;
      case "structures": return <Structures state={active} />;
      case "min-wage": return <MinWage state={active} />;
      case "output-gap": return <OutputGap />;
      case "circular-flow": return <CircularFlow />;
      case "trade": return <Trade state={active} />;
      case "development": return <Development />;
      case "growth": return <Growth state={active} />;
      default: return <Generic spec={spec} />;
    }
  };

  return (
    <div className="diagram-card rounded-2xl border p-4" style={{ borderColor: "var(--harrow-line)", background: "linear-gradient(135deg,var(--surface),var(--surface-3))" }}>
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
              {st === "base" ? "Base" : st.replace(/_/g, " ")}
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
