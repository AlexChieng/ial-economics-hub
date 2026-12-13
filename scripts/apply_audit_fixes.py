#!/usr/bin/env python3
"""
审校修正 v1（含 IAS/IA2 卷型区分）:
  · Unit 1-2 (WEC11/12, IAS): SAQ 5→4 marks; Essay 12→20 marks
  · Unit 3-4 (WEC13/14, IA2): SAQ → Data response 4 marks; Essay 12/14→20 marks (KAA12+E8)
  · Essay 答案删除固定分值拆分 → 标注 AO 等级制
  · SAQ 答案 5 分制话术 → 4 分制
用法: python3 apply_audit_fixes.py --content content
"""
import json, os, re, argparse

def strip_ao(text):
    t = re.sub(r"(?:Knowledge|Application|Analysis|Evaluation|Conclusion)\s*\(\d+\):\s*", "", text)
    t = re.sub(r"(?:知识|应用|分析|评估|结论)\s*（\d+）[:：]\s*", "", t)
    return t

SAQ_FIXES = [
    ("各 2 分 + 结构 1 分", "各 2 分"),
    ("各 2 分 + 概念运用 1 分", "各 2 分"),
    ("两个展开要点各 2 分 + 结构 1 分", "两个展开要点各 2 分"),
    ("两个展开原因各 2 分 + 结构 1 分", "两个展开原因各 2 分"),
    ("（两个展开要点各 2 分 + 结构 1 分）", "（两个展开要点各 2 分）"),
    ("（两个展开原因各 2 分 + 结构 1 分）", "（两个展开原因各 2 分）"),
    ("（图 2 分，解释 3 分）", "（图 2 分，解释 2 分）"),
    ("(diagram 2, explanation 3)", "(diagram 2, explanation 2)"),
    ("(2 developed points ×2 + 1 structure)", "(2 developed points ×2)"),
    ("(two developed points, 2×2 + 1 for use of concept)", "(two developed points, 2×2)"),
    ("（图 1 分，数值与解读 1 分）", "（图 1 分，数值与解读 1 分）"),
]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--content", default="content")
    a = ap.parse_args()
    changed = []
    for f in sorted(os.listdir(a.content)):
        if not f.endswith(".json"): continue
        p = os.path.join(a.content, f)
        d = json.load(open(p, encoding="utf-8"))
        unit = d["id"].split(".")[0]
        ia2 = unit in ("3", "4")
        touched = False
        for item in d.get("exam_corner", []):
            tier = item.get("tier", "")
            marks = item.get("marks")
            nt, nm = tier, marks
            if "SAQ" in tier and "5 marks" in tier:
                nt = tier.replace("SAQ", "Data response · Section B" if ia2 else "SAQ").replace("5 marks", "4 marks")
                nm = 4
            if "Calculate · 2 marks" in tier:
                nt = tier.replace("2 marks", "4 marks"); nm = 4
            if "Essay" in tier and "12 marks" in tier:
                nt = tier.replace("12 marks", "20 marks"); nm = 20
            if "Essay" in tier and "14 marks" in tier:
                nt = tier.replace("14 marks", "20 marks"); nm = 20
            if nt != tier or nm != marks:
                item["tier"], item["marks"] = nt, nm
                touched = True
            if nt.startswith("Essay") and ("12 marks" in tier or "14 marks" in tier):
                item["answer"]["en"] = strip_ao(item["answer"]["en"])
                item["answer"]["zh"] = strip_ao(item["answer"]["zh"])
                prefix_en = "AO level-marked (IAL 20-mark essay" + ("; KAA 12 + Evaluation 8" if ia2 else "") + "): "
                prefix_zh = "按 IAL 20 分论文 AO 等级评分" + ("（KAA 12 + Evaluation 8）" if ia2 else "") + "："
                item["answer"]["en"] = prefix_en + item["answer"]["en"]
                item["answer"]["zh"] = prefix_zh + item["answer"]["zh"]
                touched = True
            if "5 marks" in tier and "SAQ" in tier:
                for old, new in SAQ_FIXES:
                    item["answer"]["en"] = item["answer"]["en"].replace(old, new)
                    item["answer"]["zh"] = item["answer"]["zh"].replace(old, new)
                touched = True
        if touched:
            with open(p, "w", encoding="utf-8") as fh:
                json.dump(d, fh, ensure_ascii=False, indent=1)
            changed.append(f)
    print(f"[audit-fix] 修改文件 {len(changed)} 个:")
    for c in changed: print("  ", c)

if __name__ == "__main__":
    main()
