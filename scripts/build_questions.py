#!/usr/bin/env python3
"""
纯题目题库构建器 v2（按老师要求: 不含答案, 只保留 题目 + 年份标号 + 分值）
用法: python3 build_questions.py --que "<题目册.pdf>" --section "1.3.2" --topic "..." --out data/questions/<slug>.json
说明:
  · 年份标号 = 题目数据情境中的年份 (如 "Between 2016 and 2017" → 2016–2017);
    题册汇编自旧考纲卷, 无官方考季标签 (已与原卷比对验证)。
  · 分值 = 子题括号分值 + 合计。
"""
import subprocess, re, json, sys, argparse, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_question_bank import parse_que

MONTHS = r"January|February|March|April|May|June|July|August|September|October|November|December"
YR_CTX = re.compile(rf"(?:{MONTHS})\.?\s+((?:19|20)\d{{2}})|(?:in|between|from|since|to|and)\s+((?:19|20)\d{{2}})", re.I)

def collect_years(text, years):
    for m in YR_CTX.finditer(text):
        y = int(m.group(1) or m.group(2))
        if 2000 <= y <= 2026 and y not in years:
            years.append(y)
    return years

def year_label(years):
    years = sorted(set(y for y in years if 2000 <= y <= 2026))
    if not years: return None
    if len(years) == 2 and years[1] == years[0] + 1:
        return f"{years[0]}–{years[1]}"
    if len(years) == 1:
        return str(years[0])
    if len(years) > 2 and years[-1] - years[0] <= 40:
        return f"{years[0]}–{years[-1]}"
    return "、".join(str(y) for y in years)

def build_questions(que_path, section, topic):
    que = parse_que(que_path)
    questions = []
    for q in que:
        parts = []
        for ltr in sorted(q["parts"]):
            p = q["parts"][ltr]
            parts.append({"letter": ltr, "text": p["text"], "marks": p["marks"]})
        if not parts and q["stem"]:
            parts.append({"letter": "", "text": q["stem"], "marks": None})
        marks_total = q.get("total") or sum(p["marks"] for p in parts if p["marks"]) or None
        # 年份: 题目数据情境年份（stem 优先 + 子题补充）
        years = list(q["years"])
        years = collect_years(q["stem"], years)
        for p in parts:
            years = collect_years(p["text"], years)
        questions.append({
            "question_no": q["qno"], "paper_section": q["section"], "stem": q["stem"],
            "parts": parts, "marks_total": marks_total or None,
            "years": sorted(set(years)),
            "year_label": year_label(years),
        })
    questions.sort(key=lambda x: (x["paper_section"], x["question_no"]))
    return {"que_pdf": os.path.basename(que_path), "section": section, "topic": topic,
            "count": len(questions), "questions": questions}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--que", required=True)
    ap.add_argument("--section", required=True)
    ap.add_argument("--topic", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    out = build_questions(a.que, a.section, a.topic)
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    with_year = sum(1 for q in out["questions"] if q["year_label"])
    print(f"[questions] {out['count']} 题 / {with_year} 题带年份 → {a.out}")

if __name__ == "__main__":
    main()
