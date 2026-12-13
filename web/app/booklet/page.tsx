"use client";

import { useEffect } from "react";

// 复习手册已移到首页；旧地址 /booklet/ 保留为别名，跳转时带上 #章节 锚点（如 /booklet/#2.3.6）。
export default function BookletAlias() {
  useEffect(() => {
    window.location.replace("/" + window.location.hash);
  }, []);

  return (
    <div className="container-x py-16 text-center text-sm" style={{ color: "var(--harrow-muted)" }}>
      <p>正在跳转到复习手册…</p>
      <p className="mt-3">
        <a className="btn navy" href="/">
          进入复习手册 →
        </a>
      </p>
    </div>
  );
}
