#!/usr/bin/env python3
"""
站点组装器 v1: 生成可部署的完整静态站
  · index.html          门户首页（四大模块入口 + 实时统计）
  · 07-财经新闻室.html  新闻页（data/news/news-latest.json 渲染，考点标签 → 复习手册深链）
  · 08-竞赛中心.html    竞赛页（data/competitions.json 渲染，备赛路径 → 复习手册深链）
用法: python3 build_site.py
依赖: 先运行 build_booklet.py / build_total_bank.py 生成 06/05 页
"""
import json, os, re

CSS = """<style>
:root{--cream:#f6f1e5;--paper:#fdfbf5;--navy:#1c2e3f;--gold:#b4893c;--wine:#7d2333;--line:#e3dac8;--muted:#6b6355;--green:#2e7d4f}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Georgia,'Times New Roman','Songti SC',serif;background:linear-gradient(180deg,var(--cream),var(--paper) 300px);color:var(--navy);line-height:1.65}
header{position:sticky;top:0;z-index:50;background:rgba(253,251,245,.93);backdrop-filter:blur(6px);border-bottom:1px solid var(--line)}
.hd{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:10px 18px;max-width:1060px;margin:0 auto}
.logo{font-weight:700;font-size:18px}.logo small{display:block;font-weight:400;font-size:11px;color:var(--muted)}
nav{display:flex;gap:4px;flex-wrap:wrap}
nav a{font-size:13px;padding:6px 11px;border-radius:6px;color:var(--navy);text-decoration:none}
nav a:hover{background:#efe8d8}
nav a.on{background:var(--navy);color:#fff}
.wrap{max-width:1060px;margin:0 auto;padding:0 18px}
.hero{padding:40px 0 14px;text-align:center}
.hero h1{font-size:30px;margin-bottom:8px}
.hero p{color:var(--muted);max-width:680px;margin:0 auto 16px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:16px;margin:22px 0 36px}
.card{background:#fff;border:1px solid var(--line);border-radius:12px;padding:18px;box-shadow:0 1px 3px rgba(28,46,63,.05);text-decoration:none;color:var(--navy);display:block}
.card .num{font-size:11px;color:var(--gold);letter-spacing:1px}
.card h3{font-size:17px;margin:6px 0}
.card p{font-size:13px;color:var(--muted)}
.card .stat{font-size:12px;color:var(--green);font-weight:700;margin-top:8px}
.note{background:#fdf3e3;border:1px solid #eadfbe;border-radius:10px;padding:10px 14px;font-size:13px;margin:12px 0}
.pill{display:inline-block;background:var(--navy);color:#fff;border-radius:16px;padding:4px 13px;font-size:12px;margin:3px}
.pill.g{background:var(--green)}.pill.w{background:var(--wine)}.pill.o{background:var(--gold)}
h2.sec{font-size:22px;border-bottom:2px solid var(--navy);padding-bottom:8px;margin:22px 0 14px}
.ncard{background:#fff;border:1px solid var(--line);border-radius:12px;padding:15px 17px;margin:13px 0;border-left:4px solid var(--gold)}
.ncard h4{font-size:15px}
.ncard .src{font-size:12px;color:var(--gold);letter-spacing:.5px}
.ncard p{font-size:13px;color:var(--muted);margin:6px 0}
.tagchip{display:inline-block;background:#f2ecdd;border:1px solid var(--line);border-radius:12px;padding:1px 9px;margin:3px 4px 0 0;font-size:11px;color:var(--navy);text-decoration:none}
.tagchip:hover{background:var(--navy);color:#fff}
.ccard{background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px 18px;margin:13px 0}
.ccard h4{font-size:16px}
.ccard .dead{color:var(--wine);font-size:12px;margin:3px 0}
.ccard p{font-size:13px;color:var(--muted);margin:5px 0}
.prep{font-size:12px;background:#f6f1e5;border-radius:8px;padding:7px 11px;margin-top:8px}
.prep b{color:var(--gold)}
footer{border-top:1px solid var(--line);margin-top:28px;padding:20px 18px 44px;text-align:center;color:var(--muted);font-size:12px}
</style>"""

def nav(current):
    items = [("index.html", "首页 Home"), ("06-复习手册demo.html", "复习手册 Booklet"),
             ("05-真题题库总库.html", "真题题库 Papers"), ("07-财经新闻室.html", "财经新闻 News"),
             ("08-竞赛中心.html", "竞赛中心 Competitions")]
    return "<nav>" + "".join(
        f'<a href="{h}" class="{"on" if h == current else ""}">{label}</a>' for h, label in items) + "</nav>"

def esc(s):
    return (s or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

def section_link(tag):
    m = re.search(r"(\d\.\d\.\d)", tag or "")
    if m:
        return f'<a class="tagchip" href="06-复习手册demo.html#{m.group(1)}">📖 {esc(tag)}</a>'
    return f'<span class="tagchip">📖 {esc(tag)}</span>'

def build_index():
    idx = json.load(open("data/questions/index.json", encoding="utf-8"))
    n_news = json.load(open("data/news/news-latest.json", encoding="utf-8"))["count"]
    n_comp = len(json.load(open("data/competitions.json", encoding="utf-8"))["competitions"])
    n_sec = len([f for f in os.listdir("content") if f.endswith(".json")])
    html = f"""<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>A-Level Economics Hub · Edexcel IAL 经济学学习平台</title>{CSS}</head>
<body>
<header><div class="hd"><div class="logo">🎓 A-Level Economics Hub<small>Edexcel IAL Economics · 中英双语 · 四大模块</small></div>{nav("index.html")}</div></header>
<div class="wrap">
  <div class="hero">
    <h1>按章节学 · 按章节练 · 看世界 · 打比赛</h1>
    <p>仿照 IGCSE 双语复习站模式，为 Edexcel IAL Economics 打造的一站式备考平台。四个模块互相打通：每一则新闻、每一道真题，都指向一个知识点。</p>
    <div><span class="pill">① 章节复习手册</span><span class="pill">② 章节真题库</span><span class="pill g">③ 财经新闻室</span><span class="pill w">④ 竞赛中心</span></div>
  </div>
  <div class="cards">
    <a class="card" href="06-复习手册demo.html"><div class="num">MODULE 01 · BOOKLET</div><h3>按章节复习</h3>
      <p>IAL 四单元 23 节全考点：最短理解路径、考纲清单、双语精讲、关键表格、记忆钩子、满分答题模板。</p>
      <div class="stat">✅ 23/23 节 · 双语 · 进度保存</div></a>
    <a class="card" href="05-真题题库总库.html"><div class="num">MODULE 02 · QUESTION BANK</div><h3>按章节练真题</h3>
      <p>44 个主题共 {idx['total_questions']} 题，按考纲归类；每题标注年份与分值，支持筛选搜索。</p>
      <div class="stat">✅ {idx['total_questions']} 题 · 在线浏览 · 禁下载</div></a>
    <a class="card" href="07-财经新闻室.html"><div class="num">MODULE 03 · NEWS</div><h3>最新财经新闻</h3>
      <p>经济学人 / FT / WSJ 等聚合，双语摘要 + 考点雷达：每则新闻自动关联考纲章节与真题。</p>
      <div class="stat">✅ 管线就绪 · 最新 {n_news} 条</div></a>
    <a class="card" href="08-竞赛中心.html"><div class="num">MODULE 04 · COMPETITIONS</div><h3>经济学比赛更新</h3>
      <p>IEO、NEC、John Locke、Marshall 等赛事日历 + 备赛资源路径（自动关联章节与真题）。</p>
      <div class="stat">✅ {n_comp} 项赛事收录</div></a>
  </div>
  <div class="note">📌 当前为静态站 demo（双击 index.html 即可访问全站）。内容均为 AI 初稿（draft），上线前须教师审校（见《06-教师审校清单.md》）。真题版权归 Pearson Edexcel 所有，本站在线浏览、禁止下载。</div>
</div>
<footer>A-Level Economics Hub · 静态站 v0.9 · {n_sec} 节复习内容 · {idx['total_questions']} 道真题 · 数据驱动可重建<br>项目方案见 Economics网站项目/ 目录下文档</footer>
</body></html>"""
    with open("index.html", "w", encoding="utf-8") as f:
        f.write(html)
    print(f"[site] index.html ({len(html)//1024} KB)")

def build_news():
    d = json.load(open("data/news/news-latest.json", encoding="utf-8"))
    cards = []
    for it in d["items"]:
        tags = "".join(section_link(t) for t in it.get("topic_tags", []))
        desc = esc(it.get("description", ""))[:400]
        cards.append(f"""<div class="ncard"><div class="src">{esc(it['source'])} · {esc(it.get('pubDate',''))}</div>
<h4>{esc(it['title'])}</h4><p>{desc}</p>
<div>{tags or '<span style="font-size:12px;color:var(--muted)">（待打考点标签）</span>'}</div>
<div style="margin-top:6px;font-size:12px"><a href="{esc(it['link'])}" target="_blank">阅读原文 Read original →</a></div></div>""")
    src_status = " · ".join(f"{s['id']}:{'✓' if s['status']=='ok' else '（部署海外后启用）'}" for s in d["sources"])
    html = f"""<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>财经新闻室 · A-Level Economics Hub</title>{CSS}</head>
<body>
<header><div class="hd"><div class="logo">📰 财经新闻室<small>最新世界动态 × 考点雷达 · 双语摘要</small></div>{nav("07-财经新闻室.html")}</div></header>
<div class="wrap">
  <div class="hero" style="text-align:left"><h1>最新财经新闻</h1>
    <p>学生点进来看世界上正在发生什么——每则新闻自动打上考纲章节标签，点击跳转对应复习页。</p>
    <div><span class="pill">共 {d['count']} 条</span><span class="pill g">考点雷达自动打标</span><span class="pill w">版权合规：只发摘要+原文链接</span></div></div>
  <div class="note">⏱ 数据源状态：{src_status}。The Economist/FT/BBC 已配置，部署到海外服务器后自动启用。抓取更新：python3 scripts/fetch_news.py。</div>
  {''.join(cards)}
</div>
<footer>A-Level Economics Hub · 新闻页由 data/news/news-latest.json 驱动重建 · 生成于 {d['generated_at'][:19]}</footer>
</body></html>"""
    with open("07-财经新闻室.html", "w", encoding="utf-8") as f:
        f.write(html)
    print(f"[site] 07-财经新闻室.html ({len(html)//1024} KB, {d['count']} 条)")

def build_competitions():
    d = json.load(open("data/competitions.json", encoding="utf-8"))
    cards = []
    for c in d["competitions"]:
        preps = []
        for p in c["prep_path"]:
            links = " ".join(section_link(f"{s} 考点") for s in p.get("sections", []))
            preps.append(f"<div>• {esc(p['step'])} {links}</div>")
        cards.append(f"""<div class="ccard"><h4>{esc(c['name']['zh'])} <span style="font-weight:400;font-size:13px">{esc(c['name']['en'])}</span></h4>
<div class="dead">👥 {esc(c['level'])} &nbsp;|&nbsp; 📅 {esc(c['cycle'])}</div>
<p>{esc(c['format']['zh'])}</p><p>{esc(c['target_students'])}</p>
<div class="prep"><b>🎯 备赛路径：</b>{''.join(preps)}</div>
<div style="margin-top:6px;font-size:12px">{" ".join(f'<a href="{esc(l["url"])}" target="_blank">{esc(l["label"])} →</a>' for l in c["links"])}</div></div>""")
    html = f"""<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>竞赛与活动中心 · A-Level Economics Hub</title>{CSS}</head>
<body>
<header><div class="hd"><div class="logo">🏆 竞赛与活动中心<small>报名日历 · 备赛资源路径</small></div>{nav("08-竞赛中心.html")}</div></header>
<div class="wrap">
  <div class="hero" style="text-align:left"><h1>经济学比赛更新</h1>
    <p>每项赛事：适合年级 / 报名时间 / 赛制 / 备赛路径（自动关联复习章节与真题库）。</p>
    <div><span class="pill">{len(d['competitions'])} 项赛事</span><span class="pill g">备赛路径联动复习手册</span><span class="pill w">赛季前人工复核更新</span></div></div>
  {''.join(cards)}
</div>
<footer>A-Level Economics Hub · 竞赛页由 data/competitions.json 驱动重建 · 信息需在每个赛季前人工复核（官网/公众号）</footer>
</body></html>"""
    with open("08-竞赛中心.html", "w", encoding="utf-8") as f:
        f.write(html)
    print(f"[site] 08-竞赛中心.html ({len(html)//1024} KB, {len(d['competitions'])} 项)")

if __name__ == "__main__":
    build_index()
    build_news()
    build_competitions()
    print("[site] 站点组装完成: index.html + 07 新闻页 + 08 竞赛页（05/06 由各自构建器生成）")
