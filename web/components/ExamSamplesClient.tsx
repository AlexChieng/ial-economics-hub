"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { AnswerItem } from "@/lib/loadData";
import { Zh } from "@/components/Zh";

export default function ExamSamplesClient({ items }: { items: AnswerItem[] }) {
  const marksList = useMemo(() => [...new Set(items.map((i) => i.marks))].filter((m) => m >= 1).sort((a, b) => a - b), [items]);
  const [marks, setMarks] = useState<number>(marksList[0] || 1);
  const [open, setOpen] = useState<Record<string, boolean>>({});

  const pick = useMemo(() => {
    const pool = items.filter((i) => i.marks === marks);
    const micro = pool.find((i) => ["Unit 1", "Unit 3"].includes(i.unit)) || pool[0];
    const macro = pool.find((i) => ["Unit 2", "Unit 4"].includes(i.unit)) || pool.find((i) => i !== micro);
    return { micro, macro };
  }, [items, marks]);

  const card = (label: ReactNode, it?: AnswerItem, color = "var(--harrow-green)") => {
    if (!it) return null;
    const isOpen = !!open[it.id];
    return (
      <div className="rounded-2xl border bg-white p-4" style={{ borderColor: "var(--harrow-line)" }}>
        <div className="flex items-center justify-between gap-2">
          <b className="text-[13.5px]" style={{ color }}>
            {label}
            <Zh> · {it.section}</Zh>
          </b>
          <span className="chip">{it.section} · {it.marks} mark{it.marks > 1 ? "s" : ""}</span>
        </div>
        <p className="mt-2 text-[13.5px]">{it.q_en}</p>
        <Zh><p className="mt-1 text-[12px]" style={{ color: "var(--harrow-muted)" }}>{it.q_zh}</p></Zh>
        <button className="btn ghost mt-2" onClick={() => setOpen((o) => ({ ...o, [it.id]: !o[it.id] }))}>
          {isOpen ? "Hide answer" : "Show model answer"}
        </button>
        {isOpen && (
          <div className="mt-2 rounded-xl border p-3 text-[13px]" style={{ borderColor: "var(--harrow-line)", background: "var(--surface-2)" }}>
            <b style={{ color: "var(--harrow-gold)" }}>Model answer</b>
            <div className="mt-1">{it.a_en}</div>
            {it.a_zh && (
              <div className="zh mt-1.5 text-[12px]" style={{ color: "var(--harrow-muted)" }}>{it.a_zh}</div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="mb-5">
      <div className="mb-2 flex flex-wrap gap-1.5">
        {marksList.map((m) => (
          <button key={m} onClick={() => setMarks(m)}
            className={"rounded-full border px-3 py-1.5 text-[12.5px] font-semibold" + (marks === m ? " on" : "")}
            style={marks === m ? { background: "var(--harrow-navy)", color: "#fff", borderColor: "var(--harrow-navy)" } : { borderColor: "var(--harrow-line)", background: "var(--surface)" }}>
            {m} mark{m > 1 ? "s" : ""}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {card(<>Microeconomics <Zh>微观</Zh></>, pick.micro, "var(--harrow-green)")}
        {card(<>Macroeconomics <Zh>宏观</Zh></>, pick.macro, "var(--harrow-blue)")}
      </div>
    </div>
  );
}
