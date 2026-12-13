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
