#!/usr/bin/env python3
"""
审校工作簿生成器: 生成《审校工作簿.xlsx》（两个工作表）
  Sheet1 题库抽检: 每主题抽样 6 题（题号/分值/年份/题干）+ 审校结论列
  Sheet2 内容审校: 23 节清单（组件/关联真题）+ 审校结论列
用法: python3 review_workbook.py [--n 6] [--seed 42]
依赖: openpyxl（使用 dsh 运行时 Python）
"""
import json, os, random, argparse, re
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter

HEADER_FILL = PatternFill("solid", fgColor="1C2E3F")
HEADER_FONT = Font(bold=True, color="FFFFFF")
CHECK_FILL = PatternFill("solid", fgColor="FDF3E3")

def clean(s):
    """去除 PDF 提取文本中的控制字符（Excel 兼容）"""
    if s is None: return ""
    return re.sub(r"[\x00-\x1f\x7f]", " ", str(s))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--n", type=int, default=6)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--out", default="审校工作簿.xlsx")
    a = ap.parse_args()
    random.seed(a.seed)

    wb = Workbook()

    # ===== Sheet 1: 题库抽检 =====
    ws = wb.active
    ws.title = "①题库抽检"
    headers = ["单元节", "主题", "题号", "Section", "合计分", "年份标号", "题干（截断）", "✓/✗ 结论", "修正内容（分值/年份/题干）"]
    ws.append(headers)
    for c in ws[1]:
        c.fill = HEADER_FILL; c.font = HEADER_FONT; c.alignment = Alignment(vertical="center")
    n_sampled = 0
    for f in sorted(os.listdir("data/questions")):
        if f in ("index.json", "quality-report.json") or not f.endswith(".json"):
            continue
        d = json.load(open(os.path.join("data/questions", f), encoding="utf-8"))
        sample = random.sample(d["questions"], min(a.n, len(d["questions"])))
        for q in sample:
            stem = clean(" ".join((q["stem"] or "").split()))[:180]
            ws.append([d["section"], d["topic"], q["question_no"], q.get("paper_section", ""),
                       q.get("marks_total"), clean(q.get("year_label", "未标")), stem, "", ""])
            n_sampled += 1
    widths = [9, 34, 8, 9, 8, 12, 60, 10, 24]
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:I{n_sampled + 1}"

    # ===== Sheet 2: 内容审校 =====
    ws2 = wb.create_sheet("②内容审校")
    ws2.append(["节号", "标题", "组件数", "概念数", "表格数", "Exam corner", "关联真题文件", "✓/✗ 结论", "修正批注"])
    for c in ws2[1]:
        c.fill = HEADER_FILL; c.font = HEADER_FONT
    for f in sorted(os.listdir("content")):
        if not f.endswith(".json"): continue
        d = json.load(open(os.path.join("content", f), encoding="utf-8"))
        ws2.append([d["section_no"], f"{d['title']['en']} / {d['title']['zh']}",
                    len(d["spec_checklist"]) + len(d["concepts"]) + len(d["key_tables"]) +
                    len(d["key_terms"]) + len(d["exam_corner"]) + len(d["quick_fire"]) + len(d["connections"]),
                    len(d["concepts"]), len(d["key_tables"]), len(d["exam_corner"]),
                    "; ".join(os.path.basename(r) for r in d.get("related_questions", [])), "", ""])
    for i, w in enumerate([9, 46, 9, 8, 8, 12, 46, 10, 30], 1):
        ws2.column_dimensions[get_column_letter(i)].width = w
    ws2.freeze_panes = "A2"

    wb.save(a.out)
    print(f"[review] 工作簿已生成: {a.out}（题库抽样 {n_sampled} 题 + {ws2.max_row - 1} 节内容）")

if __name__ == "__main__":
    main()
