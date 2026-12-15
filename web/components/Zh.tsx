import type { ReactNode } from "react";

/** 中文块: 在 lang-en 模式下被 CSS 隐藏 */
export function Zh({ children }: { children: ReactNode }) {
  return <span className="zh">{children}</span>;
}

/** 双语行: EN 正文 + 中文要点 */
export function Bi({ en, zh, label }: { en: ReactNode; zh: ReactNode; label?: string }) {
  return (
    <>
      {label && <b>{label}</b>} {en}
      <Zh>
        <br />
        {label && <b>{label === "EN:" ? "中文：" : label}</b>} {zh}
      </Zh>
    </>
  );
}

/** 双语字符串：把中文片段（含紧跟的空白）包进 .zh，EN 模式隐藏、ZH 模式显示 */
export function BiText({ text }: { text: string }) {
  const raw = String(text);
  const i = raw.indexOf("\u0001");
  if (i >= 0) {
    return (
      <>
        {raw.slice(0, i)}
        <span className="zh">{raw.slice(i + 1)}</span>
      </>
    );
  }
  const parts = raw.split(/([\u3400-\u9fff][\u3000-\u303f\uff00-\uffef\u4e00-\u9fff\s·]*)/g);
  return (
    <>
      {parts.map((p, idx) => (/[\u4e00-\u9fff]/.test(p) ? <span key={idx} className="zh">{p}</span> : <span key={idx}>{p}</span>))}
    </>
  );
}
