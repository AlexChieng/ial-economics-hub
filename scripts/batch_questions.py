#!/usr/bin/env python3
"""
批量纯题目题库构建: 44 个主题 → data/questions/<slug>.json + index.json（不含答案）
用法: python3 batch_questions.py --dir "../Economics-Topic pastpapers-分类练习" --outdir data/questions
"""
import os, re, sys, json, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_questions import build_questions
from batch_bank import MAP, find_pair, slug

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    ap.add_argument("--outdir", default="data/questions")
    a = ap.parse_args()
    os.makedirs(a.outdir, exist_ok=True)
    summary, skip = [], []
    for base, (sec, topic) in sorted(MAP.items()):
        que, _ = find_pair(a.dir, base)
        if not que:
            skip.append(base); continue
        try:
            out = build_questions(que, sec, topic)
        except Exception as e:
            print(f"[batch] FAIL {base}: {type(e).__name__}: {e}", file=sys.stderr)
            continue
        s = slug(base)
        with open(os.path.join(a.outdir, s + ".json"), "w", encoding="utf-8") as f:
            json.dump(out, f, ensure_ascii=False, indent=1)
        with_year = sum(1 for q in out["questions"] if q["year_label"])
        summary.append({"slug": s, "section": sec, "topic": topic, "count": out["count"], "with_year": with_year})
        print(f"[batch] {sec} {base[:52]:52s} {out['count']:>4} 题 / {with_year:>3} 带年份")
    tot = sum(x["count"] for x in summary)
    wy = sum(x["with_year"] for x in summary)
    by_unit = {}
    for x in summary:
        u = "Unit " + x["section"].split(".")[0]
        by_unit.setdefault(u, {"count": 0, "with_year": 0})
        by_unit[u]["count"] += x["count"]
        by_unit[u]["with_year"] += x["with_year"]
    index = {"total_topics": len(summary), "skipped": skip, "total_questions": tot,
             "with_year": wy, "by_unit": by_unit, "topics": summary}
    with open(os.path.join(a.outdir, "index.json"), "w", encoding="utf-8") as f:
        json.dump(index, f, ensure_ascii=False, indent=2)
    print(f"\n[batch] 完成: {len(summary)} 主题 / 共 {tot} 题 / {wy} 题带年份标号 (跳过 {len(skip)})")
    print(f"[batch] 分单元: {json.dumps(by_unit, ensure_ascii=False)}")

if __name__ == "__main__":
    main()
