#!/usr/bin/env python3
"""
题库构建器 v1（题目 + 答案 配对）
用法: python3 build_question_bank.py --que "<题目册.pdf>" --ms "<答案册.pdf>" \
        --section "1.3.2" --topic "..." --out data/questions/<slug>.json
原理:
  · 答案册(Mark Scheme)结构规整(Question Number / Answer / Mark 三列) → 先解析 MS,
    得到"题目全集"骨架: 题号/子题/分值/答案文本 —— 这是配对锚点
  · 题目册文本质量参差(存在乱码层/表格行/Extract行号噪声) → 用启发式过滤,
    按 (Section, 题号) 与 MS 骨架合并
  · 输出: 每题 {qno, section, stem, parts:[{letter, text, marks, answer}], years, tags}
"""
import subprocess, re, json, argparse, os, sys
from collections import Counter

def pdftotext(path):
    r = subprocess.run(["pdftotext", path, "-"], capture_output=True, text=True)
    if r.returncode != 0: sys.exit(f"pdftotext failed: {r.stderr[:200]}")
    return r.stdout

def clean(txt):
    txt = re.sub(r"[. ]{8,}", " ", txt)
    txt = re.sub(r"\(Source:[^)\n]*\)", "", txt)
    return txt

GOOD = set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,;:()%£$&-/?!'\n\t")
def gscore(seg):
    seg = seg[:100]
    if not seg: return 0.0
    return sum(1 for c in seg if c not in GOOD) / len(seg)

CMD_WORDS = re.compile(r"explain|discuss|assess|with reference|using|calculat|analys|distinguish|evaluat|which|state|draw|identif|define|what|how|why|outline|compare", re.I)

# ---------------- MS 解析 ----------------
# 兼容两种格式: "Question\nNumber\n1(a)" 与 "Question Number 1(a)"
MS_Q = re.compile(r"(?m)^\s*Question\s*\n?\s*Number\s*\n?\s*(\d{1,2})\s*(\([a-z]\))?", re.I)
def parse_ms(path):
    txt = clean(pdftotext(path))
    ms = list(MS_Q.finditer(txt))
    out = {}
    for i, m in enumerate(ms):
        qno, letter = int(m.group(1)), m.group(2)
        seg = txt[m.start():(ms[i+1].start() if i+1 < len(ms) else len(txt))]
        # Answer 正文: 从 "Answer ... Mark" 之后到 mark 值
        am = re.search(r"Answer\s*\n?\s*Mark", seg, re.I)
        body = seg[am.end():] if am else seg
        # 清理吞入的下一个 "Question Number N(x)" 头部残留
        body = re.sub(r"Question\s*\n?\s*Number\s*\n?\s*\d{1,2}\s*(\([a-z]\))?", " ", body, flags=re.I)
        marks = None
        mm = list(re.finditer(r"\((\d{1,2})\)", body))
        if mm: marks = int(mm[-1].group(1))
        else:
            m2 = re.findall(r"(?m)^\s*(\d{1,2})\s*$", body)
            if m2: marks = int(m2[-1])
        ans = re.sub(r"\((\d{1,2})\)", "", body)
        ans = re.sub(r"\s+", " ", ans).strip()[:1500]
        if qno not in out: out[qno] = {"parts": {}, "ms_qno": qno}
        if letter:
            out[qno]["parts"][letter] = {"marks": marks, "answer": ans}
        else:
            out[qno]["answer_all"] = {"marks": marks, "answer": ans}
    return out

# ---------------- 题目册解析 ----------------
QUE_QN = re.compile(r"(?m)^\s*Question\s+(\d{1,2})\b")
QUE_MAIN = re.compile(r"(?m)^\s*(\d{1,2})\s+(\([a-z]\)|[A-Z].*|Total for Question \d+)")
SECTION = re.compile(r"(?m)^\s*SECTION ([AB])\b")
PART = re.compile(r"(?m)^\s*(\([a-z]\))")

def parse_que(path):
    txt = clean(pdftotext(path))
    sec_marks = [(m.start(), m.group(1)) for m in SECTION.finditer(txt)]
    def cur_sec(pos):
        s = "A"
        for p, lbl in sec_marks:
            if p <= pos: s = lbl
            else: break
        return s
    qn_matches = [(m.start(), int(m.group(1)), None) for m in QUE_QN.finditer(txt)]
    main_matches = [(m.start(), int(m.group(1)), m.group(2)) for m in QUE_MAIN.finditer(txt)]
    candidates = sorted(qn_matches + main_matches)
    # 过滤
    items = []
    for pos, qno, g2 in candidates:
        if qno == 0: continue  # 表格/图注行误报
        seg = txt[pos:pos+100]
        if gscore(seg) >= 0.1: continue
        sec = cur_sec(pos)
        stem = re.sub(r"\s+", " ", seg).strip()[:80]
        # "Total for Question" 行
        if "Total for Question" in stem: continue
        # SECTION B 的 Extract 行号 (5,10,15...)
        if sec == "B" and qno % 5 == 0 and qno <= 40 and not g2 == "(a)" and g2 and not CMD_WORDS.search(stem) and not stem.startswith(str(qno)+" (a)"):
            continue
        # 表格数值行
        digits = len(re.findall(r"\d{2,}", seg))
        words = len(re.findall(r"[A-Za-z]{3,}", seg))
        if digits >= 4 and words <= 4: continue
        items.append((pos, qno, sec))
    # "Total for Question N = M marks" → 题级总分（就近归属）
    total_pos = [(m.start(), int(m.group(1)), int(m.group(2))) for m in re.finditer(r"Total for Question (\d+) = (\d+) marks", txt)]
    # 按题号+Section 合并成题块: 题块边界 = 下一个"新题号"起点
    records, order = {}, []
    for i, (pos, qno, sec) in enumerate(items):
        end = items[i+1][0] if i+1 < len(items) else len(txt)
        seg = txt[pos:end]
        key = (sec, qno)
        if key not in records:
            records[key] = {"section": sec, "qno": qno, "stem": "", "parts": {}, "years": [], "total": None}
            order.append(key)
        rec = records[key]
        # stem: 该块首行(去题号)
        first = re.sub(r"\s+", " ", seg[:400]).strip()
        if not rec["stem"] and first: rec["stem"] = first[:250]
        # parts: "(x)" 行切分
        pm = [(p.start()-pos, p.group(1)) for p in PART.finditer(seg) if p.start() < end]
        bounds = [(0, "stem")] + [(off, ltr) for off, ltr in pm] + [(end-pos, None)]
        for j in range(len(bounds)-1):
            off, ltr = bounds[j]
            off2 = bounds[j+1][0]
            chunk = seg[off:off2]
            if ltr == "stem": continue
            if ltr not in rec["parts"]:
                rec["parts"][ltr] = {"text": "", "marks": None}
            if not rec["parts"][ltr]["text"]:
                rec["parts"][ltr]["text"] = re.sub(r"\s+", " ", chunk).strip()[:900]
            # 子题分值: 取子题块内第一个 (N)（年份用 4 位不会误匹配）
            mm = [int(x) for x in re.findall(r"\((\d{1,2})\)", chunk) if 1 <= int(x) <= 20]
            if mm and rec["parts"][ltr]["marks"] is None:
                rec["parts"][ltr]["marks"] = mm[0]
        # Total 行归属: 位于本块内的 Total for Question qno
        for tp, tq, tm in total_pos:
            if pos <= tp < end and tq == qno and rec["total"] is None:
                rec["total"] = tm
        for ym in re.finditer(r"(?:in|between|from|and)\s+((?:19|20)\d{2})", seg, re.I):
            y = int(ym.group(1))
            if 1990 <= y <= 2026 and y not in rec["years"]: rec["years"].append(y)
        for ym in re.finditer(r"(?m)^[ \t]*((?:19|20)\d{2})[ \t]*$", seg):
            y = int(ym.group(1))
            if 1990 <= y <= 2026 and y not in rec["years"]: rec["years"].append(y)
    return [records[k] for k in order]

def build_bank(que_path, ms_path, section, topic):
    ms = parse_ms(ms_path)
    que = parse_que(que_path)
    que_idx = {(q["section"], q["qno"]): q for q in que}

    questions = []
    for qno in sorted(ms):
        m = ms[qno]
        q = que_idx.get(("A", qno)) or que_idx.get(("B", qno))
        matched = q is not None
        q = q or {"section": "?", "stem": "", "parts": {}, "years": []}
        parts = []
        # 以 MS 的 parts 为骨架
        for letter in sorted(m["parts"]):
            p = q["parts"].get(letter, {})
            parts.append({"letter": letter, "text": p.get("text", ""), "marks": m["parts"][letter]["marks"], "answer": m["parts"][letter]["answer"]})
        if not parts and "answer_all" in m:
            parts.append({"letter": "", "text": q["stem"], "marks": m["answer_all"]["marks"], "answer": m["answer_all"]["answer"]})
        questions.append({
            "question_no": qno, "paper_section": q["section"], "stem": q["stem"],
            "parts": parts, "context_years": sorted(q["years"]),
            "marks_total": sum(p["marks"] or 0 for p in parts),
            "has_answer": any(p["answer"] for p in parts),
            "matched_que": matched,
        })
    # 题目册中有而 MS 没有的题(罕见)也保留, 答案留空
    ms_qnos = set(ms)
    for q in que:
        if q["qno"] not in ms_qnos:
            questions.append({"question_no": q["qno"], "paper_section": q["section"], "stem": q["stem"],
                "parts": [{"letter": l, "text": p["text"], "marks": p["marks"], "answer": ""} for l, p in q["parts"].items()],
                "context_years": sorted(q["years"]), "marks_total": sum((p["marks"] or 0) for p in q["parts"].values()),
                "has_answer": False, "matched_que": False})
    questions.sort(key=lambda x: (x["paper_section"], x["question_no"]))

    return {"que_pdf": os.path.basename(que_path), "ms_pdf": os.path.basename(ms_path),
            "section": section, "topic": topic,
            "count": len(questions),
            "answered": sum(1 for q in questions if q["has_answer"]),
            "questions": questions}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--que", required=True)
    ap.add_argument("--ms", required=True)
    ap.add_argument("--section", required=True)
    ap.add_argument("--topic", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    out = build_bank(a.que, a.ms, a.section, a.topic)
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
    print(f"[bank] 题库: {out['count']} 题 / 已配答案 {out['answered']} 题 → {a.out}")

if __name__ == "__main__":
    main()
