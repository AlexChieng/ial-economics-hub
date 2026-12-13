#!/usr/bin/env python3
"""
财经新闻抓取管线 v0.1（模块三 News）
用法: python3 fetch_news.py --out data/news/news-latest.json [--max 8]
功能:
  1) 从配置的 RSS 源抓取（当前网络下可达: WSJ 市场/世界、华尔街见闻、36氪;
     The Economist / FT / BBC 已配置, 当前网络超时自动跳过 —— 部署到海外服务器后自动启用)
  2) 解析 title/link/pubDate/description
  3) "考点雷达" v0: 关键词规则 → 自动打 IAL 章节标签 (inflation→2.3.1, tariffs→4.3.2 ...)
  4) 输出 JSON（按时间倒序）
版权合规: 只保留标题/导语/链接, 不转载正文。
"""
import xml.etree.ElementTree as ET
import urllib.request, json, argparse, sys, re, os
from datetime import datetime, timezone

SOURCES = [
    {"id": "economist", "name": "The Economist · 经济学人", "url": "https://www.economist.com/finance-and-economics/rss.xml",
     "note": "当前网络不可达（部署海外后启用）", "region": "overseas"},
    {"id": "ft", "name": "Financial Times · 金融时报", "url": "https://www.ft.com/rss/home",
     "note": "当前网络不可达", "region": "overseas"},
    {"id": "bbc", "name": "BBC Business", "url": "http://feeds.bbci.co.uk/news/business/rss.xml",
     "note": "当前网络不可达", "region": "overseas"},
    {"id": "wsj-markets", "name": "WSJ Markets · 华尔街日报市场", "url": "https://feeds.a.dj.com/rss/RSSMarketsMain.xml", "region": "reachable"},
    {"id": "wsj-world", "name": "WSJ World News", "url": "https://feeds.a.dj.com/rss/RSSWorldNews.xml", "region": "reachable"},
]

# 考点雷达 v0：关键词（正则，小写）→ IAL 章节标签（新闻均为英文源）
TAG_RULES = [
    (r"infl[a-z]*|cpi|price (ris|pressur)|cost of living", "2.3.1 Inflation 通胀"),
    (r"tariff|trade war|protection", "4.3.2 Trade & tariffs 贸易与关税"),
    (r"interest rate|central bank|fed\b|ecb|rate cut|rate hike|monetary", "2.3.6 Monetary policy 货币政策"),
    (r"oil|energy|gas price|commodit", "2.3.3 AS shock 供给冲击"),
    (r"job|unemploy|labou?r market|wage|payroll", "3.3.4 Labour markets 劳动力市场"),
    (r"exchange rate|currency|dollar|yuan|sterling|euro\b|devalu", "4.3.3 Exchange rates 汇率"),
    (r"recession|gdp|growth|downturn|stimulus", "2.3.5 Economic growth 经济增长"),
    (r"tax|fiscal|budget|deficit|debt", "4.3.5 Fiscal policy 财政政策"),
    (r"ai\b|artificial intelligence|tech( |$)|chip", "3.3.3 Tech markets 科技市场"),
    (r"monopol|antitrust|competition authorit", "3.3.3 Market structures 市场结构"),
    (r"china|chinese", "4.3.6 Emerging economies 新兴经济体"),
    (r"poverty|inequalit", "4.3.4 Poverty & inequality 贫困与不平等"),
]

def fetch(url, timeout=15):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (EconomicsHub/0.1)"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()

def parse_feed(xml_bytes):
    try:
        root = ET.fromstring(xml_bytes)
    except ET.ParseError as e:
        return []
    items = []
    for it in root.findall(".//item"):
        def t(tag):
            el = it.find(tag)
            return (el.text or "").strip() if el is not None and el.text else ""
        items.append({"title": t("title"), "link": t("link"), "description": t("description"), "pubDate": t("pubDate")})
    return items

def tag_news(title, desc):
    text = (title + " " + desc).lower()
    return [zh for pat, zh in TAG_RULES if re.search(pat, text)]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="data/news/news-latest.json")
    ap.add_argument("--max", type=int, default=8)
    a = ap.parse_args()

    all_items, src_status = [], []
    for s in SOURCES:
        try:
            items = parse_feed(fetch(s["url"]))
            src_status.append({"id": s["id"], "status": "ok", "items": len(items)})
        except Exception as e:
            src_status.append({"id": s["id"], "status": f"fail: {type(e).__name__}", "note": s.get("note", "")})
            print(f"[fetch_news] SKIP {s['name']}: {type(e).__name__} ({s.get('note','')})", file=sys.stderr)
            continue
        for it in items[:a.max]:
            tags = tag_news(it["title"], it["description"])
            all_items.append({"source": s["name"], "source_id": s["id"], **it, "topic_tags": tags})

    # 时间倒序（pubDate 解析失败则排后面；兼容 GMT 后缀）
    def key(x):
        s = (x.get("pubDate") or "").strip()
        s = s.replace(" GMT", " +0000").replace(" UT", " +0000")
        try: return datetime.strptime(s, "%a, %d %b %Y %H:%M:%S %z")
        except Exception: return datetime.min.replace(tzinfo=timezone.utc)
    all_items.sort(key=key, reverse=True)

    out = {"generated_at": datetime.now(timezone.utc).isoformat(), "sources": src_status, "count": len(all_items), "items": all_items}
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
    print(f"[fetch_news] 共抓取 {len(all_items)} 条 → {a.out}")
    print(f"[fetch_news] 源状态: " + "; ".join(f"{x['id']}:{x['status']}" for x in src_status))
    tagged = sum(1 for x in all_items if x["topic_tags"])
    print(f"[fetch_news] 已自动打考点标签: {tagged}/{len(all_items)}")

if __name__ == "__main__":
    main()
