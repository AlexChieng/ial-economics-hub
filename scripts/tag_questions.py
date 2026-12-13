#!/usr/bin/env python3
"""
真题逐题打标管线 v0.2（切题算法重写）
用法: python3 tag_questions.py "<题册PDF路径>" --section "1.3.2" --topic "..." --out <输出json>
切题原理（针对本批题册的排版特征）:
  1) 主问题行: 行首 "数字 + (a)/大写字母"（如 "1 (a) The income..."、"2 Between 2016..."）
  2) 子题行:   行首 "(a) (b) (c)..."（可能不带题号）
  3) 终止行:   "Total for Question N = M marks"
  4) Section A/B 重置题号 → 用 (section, qno) 作主键
  5) 每题: stem + parts[{letter, marks, type, text}] + 情境年份 + 知识点标签
输出: JSON（questions 表 schema, 见方案文档第五节）
"""
import subprocess, re, json, sys, argparse, os
from collections import Counter

MAIN_Q = re.compile(r"(?m)^[ \t]*(\d{1,2})[ \t]+(\([a-z]\)|[A-Z])")
PART_Q = re.compile(r"(?m)^[ \t]*(\([a-z]\))")
TOTAL_Q = re.compile(r"Total for Question (\d+) = (\d+) marks")
SECTION_Q = re.compile(r"(?m)^[ \t]*SECTION ([AB])")

def pdftotext(path):
    r = subprocess.run(["pdftotext", path, "-"], capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"pdftotext failed: {r.stderr[:200]}")
    return r.stdout

def clean(txt):
    txt = re.sub(r"[. ]{8,}", " ", txt)      # 答题虚线行
    txt = re.sub(r"\(Source:[^)\n]*\)", "", txt)  # 来源 URL（含年份噪声）
    return txt

def classify(text):
    opts = re.findall(r"(?m)^[ \t]*([A-D])[ \t\-–—]+", text)
    n = len(set(opts))
    tags = []
    if re.search(r"calculat|show your work|workings", text, re.I): tags.append("计算 Calculate")
    if re.search(r"draw|diagram", text, re.I): tags.append("画图 Diagram")
    return ("MCQ" if n >= 4 else "SAQ"), tags

def tag_pdf(pdf_path, section, topic):
    txt = clean(pdftotext(pdf_path))
    mains = list(MAIN_Q.finditer(txt))
    parts = list(PART_Q.finditer(txt))
    totals = {int(m.group(1)): int(m.group(2)) for m in TOTAL_Q.finditer(txt)}
    # Section 标记位置（题号在 A/B 内重置）
    sec_marks = [(m.start(), m.group(1)) for m in SECTION_Q.finditer(txt)]
    def cur_section(pos):
        s = "A"
        for p, lbl in sec_marks:
            if p <= pos: s = lbl
            else: break
        return s

    records, order = {}, []
    for i, m in enumerate(mains):
        end = mains[i+1].start() if i+1 < len(mains) else len(txt)
        seg = txt[m.start():end]
        qno = int(m.group(1))
        sec = cur_section(m.start())
        key = (sec, qno)
        # 子题切分
        part_marks = [(p.start() - m.start(), p.group(1)) for p in parts if m.start() <= p.start() < end]
        chunks = []
        prev = 0
        stem = seg[:part_marks[0][0]].strip() if part_marks else seg.strip()
        for off, letter in part_marks:
            chunks.append((letter, seg[prev:off]))
            prev = off
        chunks.append((None, seg[prev:]))
        plist = []
        for letter, body in chunks:
            if letter is None:  # 尾块: 可能含 Total 行/下一页残片
                continue
            marks = [int(x) for x in re.findall(r"\((\d{1,2})\)", body)][:1] or []
            t, tags = classify(body)
            plist.append({"part": letter, "marks": marks[0] if marks else None,
                          "type": t, "tags": tags,
                          "text_preview": re.sub(r"\s+", " ", body).strip()[:600]})
        # 年份: 仅取 "in/between/from 20xx" 上下文或独立年份行（数据表）
        yrs = []
        for ym in re.finditer(r"(?:in|between|from|and)\s+((?:19|20)\d{2})", stem + " " + " ".join(p["text_preview"] for p in plist), re.I):
            y = int(ym.group(1))
            if 1990 <= y <= 2026 and y not in yrs: yrs.append(y)
        # 数据表独立年份行
        for ym in re.finditer(r"(?m)^[ \t]*((?:19|20)\d{2})[ \t]*$", seg):
            y = int(ym.group(1))
            if 1990 <= y <= 2026 and y not in yrs: yrs.append(y)
        yrs = sorted(yrs)
        if key not in records:
            records[key] = {"section_no": section, "topic": topic,
                            "paper_section": sec, "question_no": qno,
                            "stem": re.sub(r"\s+", " ", stem).strip()[:400],
                            "parts": [], "context_years": [], "tags": [],
                            "marks_total": None, "source_pdf": os.path.basename(pdf_path)}
            order.append(key)
        rec = records[key]
        rec["parts"] += plist
        rec["context_years"] = sorted(set(rec["context_years"] + yrs))
        # 主问题级标签: 任意子题为 MCQ 则包含 MCQ; 计算/画图合并
        if any(p["type"] == "MCQ" for p in plist): rec["tags"] = sorted(set(rec["tags"] + ["MCQ"]))
        for p in plist: rec["tags"] = sorted(set(rec["tags"] + p["tags"]))
    result = []
    for key in order:
        rec = records[key]
        rec["parts"] = sorted(rec["parts"], key=lambda p: p["part"])
        total = totals.get(rec["question_no"])
        if total is None: total = sum(p["marks"] or 0 for p in rec["parts"])
        rec["marks_total"] = total
        pt = {p["type"] for p in rec["parts"]}
        rec["type"] = "MCQ" if pt == {"MCQ"} else ("SAQ" if pt == {"SAQ"} else "Mixed")
        result.append(rec)
    return result

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pdf")
    ap.add_argument("--section", required=True)
    ap.add_argument("--topic", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    result = tag_pdf(a.pdf, a.section, a.topic)
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump({"pdf": os.path.basename(a.pdf), "section": a.section,
                   "topic": a.topic, "count": len(result), "questions": result},
                  f, ensure_ascii=False, indent=2)
    types = Counter(q["type"] for q in result)
    print(f"[tag] {os.path.basename(a.pdf)} → {len(result)} 题 {dict(types)} → {a.out}")

if __name__ == "__main__":
    main()
