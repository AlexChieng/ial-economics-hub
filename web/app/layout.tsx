import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource/geist-sans/400.css";
import "@fontsource/geist-sans/500.css";
import "@fontsource/geist-sans/600.css";
import "@fontsource/geist-sans/700.css";
import "@fontsource/geist-mono/400.css";
import Nav from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "A-Level Economics Hub · Edexcel IAL 经济学学习平台",
  description:
    "Edexcel IAL Economics 一站式备考平台：23 节双语复习手册、1,100+ 道按章节归类真题、财经新闻考点雷达、经济学竞赛中心。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <Nav />
        <main>{children}</main>
        <footer className="site-footer" style={{ borderTop: "1px solid var(--harrow-line)", marginTop: 40 }}>
          <div className="container-x flex flex-wrap items-center justify-between gap-3 py-6 text-xs" style={{ color: "var(--harrow-muted)" }}>
            <span>
              <b style={{ color: "var(--harrow-navy)" }}>🎓 A-Level Economics Hub</b> · Edexcel IAL Economics
              <span className="zh"> · 与参考站同技术栈：Next.js + Tailwind + Geist + harrow 主题</span>
            </span>
            <span className="flex gap-3">
              <Link href="/booklet/">复习手册</Link>
              <Link href="/papers/">真题库</Link>
              <Link href="/news/">新闻</Link>
              <Link href="/competitions/">竞赛</Link>
            </span>
            <span>
              内容版权归 Pearson Edexcel · 仅供在线学习 · 禁止下载
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
