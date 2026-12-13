#!/usr/bin/env python3
"""
审校抽样导出: 从每个主题题库随机抽 N 题, 导出为可批注的 Markdown
用法: python3 review_sample.py --dir data/questions --n 8 --out 审校样本.md [--seed 42]
"""
import json, os, random, argparse

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", default="data/questions")
    ap.add_argument("--n", type=int, default=8)
    ap.add_argument("--out", default="审校样本.md")
    ap.add_argument("--seed", type=int, default=42)
    a = ap.parse_args()
    random.seed(a.seed)

    lines = ["# 真题题库审校抽样（每册随机 %d 题）\n" % a.n,
             "> 批注方式：在每题下直接写检查结论（✓ 通过 / ✗ 问题描述）。检查点见《06-教师审校清单.md》\n"]
    for f in sorted(os.listdir(a.dir)):
        if f == "index.json" or not f.endswith(".json"):
            continue
        d = json.load(open(os.path.join(a.dir, f), encoding="utf-8"))
        qs = d["questions"]
        sample = random.sample(qs, min(a.n, len(qs)))
        lines.append(f"\n## {d['section']} · {d['topic']}（{d['count']} 题 / 已配 {d['answered']} 题）\n")
        lines.append(f"*题册 {d['que_pdf']} | 答案册 {d['ms_pdf']}*\n")
        for q in sample:
            lines.append(f"\n### Q{q['question_no']}（Section {q['paper_section']}，{q['marks_total']} 分）\n")
            lines.append(f"**题干**：{q['stem'][:300]}\n")
            for p in q["parts"][:3]:
                if p["text"]:
                    lines.append(f"- ({p['letter'] or '-'}) [{p['marks'] or '?'} 分] {p['text'][:220]}\n")
                if p["answer"]:
                    lines.append(f"  - **答案**：{p['answer'][:350]}\n")
                elif not p["text"] and not p["answer"]:
                    lines.append(f"- ({p['letter'] or '-'}) ⚠ 题干与答案均缺失\n")
            lines.append("> 检查：□ 题号对应 □ 分值 □ 答案完整 □ 题干可用　结论：\n")
    with open(a.out, "w", encoding="utf-8") as f:
        f.writelines(lines)
    print(f"[review] 抽样完成 → {a.out}")

if __name__ == "__main__":
    main()
