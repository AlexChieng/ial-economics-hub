import type { ReactNode } from "react";
import { Zh } from "@/components/Zh";

/**
 * 全站统一头图（对齐参考站 navy hero + Scridodo 的信息层级）
 * eyebrow: 范围标识; title: 英文主标题; zh: 中文标题; desc: 一句话价值说明; stats: 统计胶囊; children: 额外操作
 */
export default function PageHero({
  eyebrow,
  title,
  zh,
  desc,
  stats,
  children,
  compact = false,
}: {
  eyebrow?: string;
  title: string;
  zh?: string;
  desc?: ReactNode;
  stats?: ReactNode[];
  children?: ReactNode;
  compact?: boolean;
}) {
  return (
    <section className={compact ? "mb-4" : "mb-5"}>
      <div
        className="panel-navy rounded-3xl px-6 md:px-8"
        style={{
          background:
            "linear-gradient(120deg, #14283a 0%, #1c4b73 55%, #2b5f8a 100%)",
          color: "#fff",
          paddingTop: compact ? 18 : 30,
          paddingBottom: compact ? 18 : 30,
          boxShadow: "var(--shadow-md)",
        }}
      >
        {eyebrow && (
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full px-3 py-0.5 text-[11px] font-semibold tracking-[0.14em] uppercase"
              style={{ background: "rgba(255,255,255,0.14)", color: "#f4e6c2" }}
            >
              {eyebrow}
            </span>
          </div>
        )}
        <h1 className={"font-extrabold leading-tight " + (compact ? "mt-1.5 text-xl md:text-2xl" : "mt-2 text-2xl md:text-[30px]")}>
          {title}
          {zh && (
            <Zh>
              <span className="ml-2 text-[0.72em] font-bold" style={{ color: "#f0d9a3" }}>{zh}</span>
            </Zh>
          )}
        </h1>
        {desc && (
          <p className={"mt-1.5 max-w-3xl text-[13.5px] leading-relaxed " + (compact ? "" : "text-[14px]")}
            style={{ color: "rgba(255,255,255,0.82)" }}>
            {desc}
          </p>
        )}
        {stats && stats.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {stats.map((s, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[12.5px] font-semibold"
                style={{ background: "rgba(255,255,255,0.12)", color: "#fff" }}
              >
                {s}
              </span>
            ))}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
