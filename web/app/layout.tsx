import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource/geist-sans/400.css";
import "@fontsource/geist-sans/500.css";
import "@fontsource/geist-sans/600.css";
import "@fontsource/geist-sans/700.css";
import "@fontsource/geist-mono/400.css";
import Nav from "@/components/Nav";
import { Zh } from "@/components/Zh";
import "./globals.css";

export const metadata: Metadata = {
  title: "A-Level Economics Hub · Edexcel IAL Economics",
  description:
    "Edexcel IAL Economics revision hub: 23 bilingual revision sections, 1,129 topic-organised past questions, chains of reasoning, flashcards, exam-linked news and a competitions centre.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script dangerouslySetInnerHTML={{ __html: 'try{if(localStorage.getItem("ialTheme")==="dark")document.documentElement.setAttribute("data-theme","dark");if(localStorage.getItem("ialLang")!=="both")document.body.classList.add("lang-en")}catch(e){}' }} />
        <Nav />
        <main>{children}</main>
        <footer className="site-footer" style={{ borderTop: "1px solid var(--harrow-line)", marginTop: 40 }}>
          <div className="container-x flex flex-wrap items-center justify-between gap-3 py-6 text-xs" style={{ color: "var(--harrow-muted)" }}>
            <span>
              <b style={{ color: "var(--ink)" }}>A-Level Economics Hub</b> · Edexcel IAL Economics
            </span>
            <span className="flex gap-3">
              <Link href="/">Booklet <Zh>复习手册</Zh></Link>
              <Link href="/flashcards/">Flashcards <Zh>闪卡</Zh></Link>
              <Link href="/papers/">Papers <Zh>真题库</Zh></Link>
              <Link href="/news/">News <Zh>新闻</Zh></Link>
              <Link href="/competitions/">Competitions <Zh>竞赛</Zh></Link>
            </span>
            <span>Content © Pearson Edexcel · for online study only · no downloads</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
