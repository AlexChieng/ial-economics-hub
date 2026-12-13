#!/usr/bin/env python3
"""
内容一致性校验器: 检查 23 节内容完整性 + 每节真题覆盖情况
用法: python3 validate_content.py --content content --questions data/questions
检查项:
  1. 内容 11 组件完整性（最短路径/考纲清单/概念/表格/术语/例题/快问快答）
  2. related_questions 引用的题库文件存在
  3. 每个考纲节的真题覆盖数（44 主题 → 23 节 映射）
输出: 控制台报告 + data/coverage-report.json
"""
import json, os, argparse, re

REQUIRED = ["id", "title", "shortest_way", "spec_checklist", "concepts", "key_tables",
            "connections", "key_terms", "exam_corner", "quick_fire"]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--content", default="content")
    ap.add_argument("--questions", default="data/questions")
    a = ap.parse_args()

    issues = []
    sections = {}
    for f in sorted(os.listdir(a.content)):
        if not f.endswith(".json"): continue
        d = json.load(open(os.path.join(a.content, f), encoding="utf-8"))
        missing = [k for k in REQUIRED if not d.get(k)]
        if missing: issues.append(f"{d.get('id','?')} 缺组件: {missing}")
        # related_questions 文件存在性
        for r in d.get("related_questions", []):
            if not os.path.exists(r):
                issues.append(f"{d.get('id','?')} 引用不存在的题库文件: {r}")
        sections[d["section_no"]] = d

    # 23 节全覆盖检查
    expected = [f"{u}.{i}" for u in range(1, 5) for i in [
        (1, [1,2,3,4,5,6]), (2, [1,2,3,4,5,6]), (3, [1,2,3,4,5]), (4, [1,2,3,4,5,6])][u-1][1]]
    # 上述推导过于复杂, 直接列出
    expected = []
    for u, ns in [(1, 6), (2, 6), (3, 5), (4, 6)]:
        for i in range(1, ns + 1):
            expected.append(f"{u}.3.{i}")
    missing_sec = [s for s in expected if s not in sections]
    if missing_sec: issues.append(f"考纲缺节: {missing_sec}")

    # 真题覆盖: 每节挂载的主题数与题目数
    # 共用题册: 部分主题册合并多个考纲节的题目, 计入相关节
    SHARED = {
        "1.3.3": ["supply-demand-1-2-2-1-2-4", "elasticities-1-2-3-1-2-5"],
        "2.3.3": ["aggregate-demand-aggregate-supply-2-2-2-3"],
        "2.3.5": ["economic-growth-2-1-1-2-5"],
    }
    coverage = {}
    file_counts = {}
    for f in sorted(os.listdir(a.questions)):
        if f in ("index.json", "quality-report.json") or not f.endswith(".json"): continue
        d = json.load(open(os.path.join(a.questions, f), encoding="utf-8"))
        sec = d["section"]
        file_counts[f[:-5]] = (sec, d["count"])
        coverage.setdefault(sec, {"topics": 0, "questions": 0})
        coverage[sec]["topics"] += 1
        coverage[sec]["questions"] += d["count"]
    for sec, slugs in SHARED.items():
        for s in slugs:
            if s in file_counts:
                coverage.setdefault(sec, {"topics": 0, "questions": 0})
                coverage[sec]["topics"] += 1
                coverage[sec]["questions"] += file_counts[s][1]
    no_q = [s for s in expected if s not in coverage]
    if no_q: issues.append(f"无真题覆盖的节: {no_q}")

    report = {"sections": len(sections), "expected": len(expected), "missing_sections": missing_sec,
              "no_question_coverage": no_q, "coverage": coverage, "issues": issues}
    os.makedirs("data", exist_ok=True)
    with open("data/coverage-report.json", "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)
    print(f"[validate] 内容节数 {len(sections)}/{len(expected)} | 真题覆盖节数 {len(coverage)}")
    print(f"[validate] 问题 {len(issues)} 条:")
    for i in issues[:15]: print("  ✗", i)
    if not issues: print("  ✓ 全部通过")
    print("[validate] 各节题目数（仅列低覆盖）:")
    for s in expected:
        c = coverage.get(s, {"topics": 0, "questions": 0})
        if c["questions"] < 10:
            print(f"  {s}: {c['topics']} 主题 / {c['questions']} 题  ← 建议补题或标注")

if __name__ == "__main__":
    main()
