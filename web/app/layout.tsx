import type { Metadata } from "next";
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
        <footer className="mx-auto max-w-[1060px] px-4 pb-10 pt-5 text-center text-xs" style={{ color: "var(--harrow-muted)", borderTop: "1px solid var(--harrow-line)" }}>
          A-Level Economics Hub · Next.js + Tailwind（与参考站同技术栈）· 内容版权归 Pearson Edexcel，仅供在线学习，禁止下载
        </footer>
      </body>
    </html>
  );
}
