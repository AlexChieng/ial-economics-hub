#!/usr/bin/env python3
"""
批量题库构建: 对全部 44 个主题册跑 题目+答案配对, 输出 data/questions/<slug>.json + index.json
用法: python3 batch_bank.py --dir "../Economics-Topic pastpapers-分类练习" --outdir data/questions
"""
import os, re, sys, json, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_question_bank import build_bank

# 题册基名(去 .pdf / 去 (1) / 去尾部 -) → (IAL节号, 主题)
MAP = {
 "Aggregate-Demand-Aggregate-Supply-2.2-2.3": ("2.3.2", "Aggregate demand & aggregate supply"),
 "Balance-of-Payments-2.1.4": ("2.3.1", "Balance of payments"),
 "Balance-of-Payments-Exchange-Rates-International-Competitiveness-4.1.7-4.1.8-4.1.9": ("4.3.3", "Balance of payments, exchange rates & international competitiveness"),
 "Business-Growth-3.1.1-3.1.2-3.3.3": ("3.3.1", "Business growth"),
 "Business-Objectives-3.2.1": ("3.3.1", "Business objectives"),
 "Conflicts-Trade-Offs-Between-Objectives-Policies-2.6.4": ("2.3.6", "Conflicts between macroeconomic objectives"),
 "Consumer-Producer-Surplus-1.2.8": ("1.3.4", "Consumer & producer surplus"),
 "Contestability-3.4.7": ("3.3.3", "Contestability"),
 "Demand-Side-Policies-2.6.2": ("2.3.6", "Demand-side policies"),
 "Economic-Growth-2.1.1-2.5": ("2.3.1", "Economic growth"),
 "Efficiency-3.4.1": ("3.3.3", "Efficiency"),
 "Elasticities-1.2.3-1.2.5": ("1.3.2", "Price, income and cross elasticities of demand"),
 "Emerging-Developing-Economies-4.3": ("4.3.6", "Growth and development in developing economies"),
 "Employment-Unemployment-2.1.3": ("2.3.1", "Employment and unemployment"),
 "Externalities-1.3.2": ("1.3.5", "Externalities"),
 "Globalisation-Specialisation-Trade-Pattern-of-Trade-Terms-of-Trade-4.1.1-4.1.2-4.1.3-4.1.4": ("4.3.1", "Globalisation, trade and terms of trade"),
 "Government-Failure-1.4.2": ("1.3.6", "Government failure"),
 "Government-Intervention-3.6": ("3.3.5", "Government intervention (business)"),
 "Government-Intervention-in-Markets-1.4.1": ("1.3.6", "Government intervention in markets"),
 "Indirect-Taxation-1.4.1": ("1.3.4", "Indirect taxes"),
 "Inflation-Deflation-2.1.2": ("2.3.1", "Inflation and deflation"),
 "Labour-Market-3.5": ("3.3.4", "Labour markets"),
 "Market-Failure-1.3": ("1.3.5", "Market failure"),
 "Monopolistic-Competition-3.4.3": ("3.3.3", "Monopolistic competition"),
 "Monopoly-3.4.5": ("3.3.3", "Monopoly"),
 "Monopsony-3.4.6": ("3.3.3", "Monopsony"),
 "National-Income-2.4": ("2.3.4", "National income and the multiplier"),
 "Oligopoly-3.4.4": ("3.3.3", "Oligopoly"),
 "PPF-Opportunity-Cost-1.1.3-1.1.4": ("1.3.1", "PPF and opportunity cost"),
 "Perfect-Competition-3.4.2": ("3.3.3", "Perfect competition"),
 "Positive-Normative-Statements-1.1.2": ("1.3.1", "Positive and normative statements"),
 "Poverty-Inequality-4.2": ("4.3.4", "Poverty and inequality"),
 "Protectionism-4.1.6": ("4.3.2", "Restrictions on free trade"),
 "Rational-Irrational-Behaviour-1.2.1-1.2.10": ("1.3.2", "Rational and irrational behaviour"),
 "Revenue-Costs-Profits-3.3": ("3.3.2", "Revenue, costs and profits"),
 "Role-of-the-State-in-the-Macroeconomy-4.5": ("4.3.5", "Role of the state in the macroeconomy"),
 "Specialisation-1.1.5": ("1.3.1", "Specialisation and division of labour"),
 "Subsidies-1.4.1": ("1.3.4", "Subsidies"),
 "Supply-Demand-1.2.2-1.2.4": ("1.3.2", "Demand and supply"),
 "Supply-Side-Policies-2.6.3": ("2.3.6", "Supply-side policies"),
 "The-Financial-Sector-4.4": ("4.3.5", "The financial sector"),
 "Tradable-Pollution-Permits-1.4.1": ("1.3.6", "Tradable pollution permits"),
 "Trading-Blocs-the-WTO-4.1.5": ("4.3.2", "Trading blocs and the WTO"),
 "Types-of-Economies-1.1.6": ("1.3.1", "Types of economies"),
}

def norm(name):
    return name.replace("(1)", "").rstrip("-").strip()

def slug(name):
    s = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return s[:80]

def find_pair(d, base):
    """返回 (que_path, ms_path) 或 (None, None)；兼容文件名尾部 "-" 与 "(1)" 变体"""
    que_cands = [base + ".pdf", base + "(1).pdf", base + "-.pdf", base + "-(1).pdf"]
    que = next((os.path.join(d, c) for c in que_cands if os.path.exists(os.path.join(d, c))), None)
    if que is None: return None, None
    ms_pat = ["-Mark-Scheme.pdf", "-Mark-Scheme(1).pdf", "-MS.pdf", "-MS(1).pdf", "-MS-.pdf", "-MS-(1).pdf", "-ms.pdf", "-msc.pdf"]
    ms = None
    for p in ms_pat:
        cand = base + p
        if os.path.exists(os.path.join(d, cand)):
            ms = os.path.join(d, cand); break
    return que, ms

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    ap.add_argument("--outdir", default="data/questions")
    a = ap.parse_args()

    os.makedirs(a.outdir, exist_ok=True)
    summary = []
    skip = []
    for base, (sec, topic) in sorted(MAP.items()):
        que, ms = find_pair(a.dir, base)
        if not que or not ms:
            skip.append(base); continue
        try:
            out = build_bank(que, ms, sec, topic)
        except Exception as e:
            print(f"[batch] FAIL {base}: {type(e).__name__}: {e}", file=sys.stderr)
            continue
        s = slug(base)
        with open(os.path.join(a.outdir, s + ".json"), "w", encoding="utf-8") as f:
            json.dump(out, f, ensure_ascii=False, indent=1)
        summary.append({"slug": s, "section": sec, "topic": topic, "count": out["count"], "answered": out["answered"]})
        print(f"[batch] {sec} {base[:55]:55s} {out['count']:>4} 题 / {out['answered']:>3} 已配答案")

    tot = sum(x["count"] for x in summary)
    ans = sum(x["answered"] for x in summary)
    by_unit = {}
    for x in summary:
        u = "Unit " + x["section"].split(".")[0]
        by_unit.setdefault(u, {"count": 0, "answered": 0})
        by_unit[u]["count"] += x["count"]
        by_unit[u]["answered"] += x["answered"]
    index = {"total_topics": len(summary), "skipped": skip, "total_questions": tot,
             "answered": ans, "by_unit": by_unit, "topics": summary}
    with open(os.path.join(a.outdir, "index.json"), "w", encoding="utf-8") as f:
        json.dump(index, f, ensure_ascii=False, indent=2)
    print(f"\n[batch] 完成: {len(summary)} 个主题 / 共 {tot} 题 / {ans} 题已配答案 (跳过 {len(skip)} 个缺文件主题)")
    print(f"[batch] 分单元: {json.dumps(by_unit, ensure_ascii=False)}")

if __name__ == "__main__":
    main()
