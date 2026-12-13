#!/usr/bin/env python3
"""
题库质量报告: 统计每个主题的题目质量指标, 指导教师审校优先级
用法: python3 quality_report.py --dir data/questions --out data/questions/quality-report.json
指标: 题目数 / 空题干比例 / 分值缺失比例 / 年份覆盖率 / 单题平均子题数
"""
import json, os, argparse

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", default="data/questions")
    ap.add_argument("--out", default="data/questions/quality-report.json")
    a = ap.parse_args()
    rows = []
    for f in sorted(os.listdir(a.dir)):
        if f in ("index.json", "quality-report.json") or not f.endswith(".json"):
            continue
        d = json.load(open(os.path.join(a.dir, f), encoding="utf-8"))
        qs = d["questions"]
        n = len(qs)
        if not n:
            continue
        empty_stem = sum(1 for q in qs if len((q["stem"] or "").strip()) < 20)
        no_marks = sum(1 for q in qs if not q["marks_total"])
        part_marks_missing = sum(1 for q in qs for p in q["parts"] if p["marks"] is None)
        with_year = sum(1 for q in qs if q.get("year_label"))
        rows.append({
            "slug": f[:-5], "section": d["section"], "topic": d["topic"],
            "count": n, "empty_stem": empty_stem, "no_marks": no_marks,
            "part_marks_missing": part_marks_missing,
            "with_year": with_year, "with_year_rate": round(with_year / n, 3),
            "quality": "high" if empty_stem / n < 0.2 and no_marks / n < 0.3 else "check",
        })
    tot = {k: sum(r[k] for r in rows) for k in ["count", "empty_stem", "no_marks", "part_marks_missing", "with_year"]}
    report = {"total": tot, "topics": rows}
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)
    # 控制台摘要: 需重点审校的册子
    worst = sorted(rows, key=lambda r: (r["empty_stem"] / r["count"], r["no_marks"] / r["count"]), reverse=True)[:10]
    print(f"[quality] {len(rows)} 主题 / {tot['count']} 题: 空题干 {tot['empty_stem']} / 缺合计分 {tot['no_marks']} / 缺子题分 {tot['part_marks_missing']} / 带年份 {tot['with_year']}")
    print("[quality] 需重点审校的 10 册:")
    for r in worst:
        print(f"  {r['section']} {r['topic'][:36]:38s} {r['count']:>3} 题 空题干{r['empty_stem']:>2} 缺分{r['no_marks']:>2}")

if __name__ == "__main__":
    main()
