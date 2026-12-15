"use client";

import { useEffect } from "react";

// 复习手册已移到首页；旧地址 /booklet/ 保留为别名，跳转时带上 #章节 锚点（如 /booklet/#2.3.6）。
export default function BookletAlias() {
  useEffect(() => {
    window.location.replace("/" + window.location.hash);
  }, []);

  return (
    <div className="container-x py-16 text-center text-sm" style={{ color: "var(--harrow-muted)" }}>
      <p>Redirecting to the booklet…</p>
      <p className="mt-3">
        <a className="btn navy" href="/">
          Open the booklet →
        </a>
      </p>
    </div>
  );
}
