#!/usr/bin/env python3
"""
审计修正 v2: 子代理审计发现的针对性问题（逐文件批量替换）
用法: python3 apply_audit_fixes2.py --content content
"""
import json, os, argparse

def rep(d, path, old, new, must=True):
    """按 JSON 路径取字符串并替换; 返回是否成功"""
    node = d
    for k in path[:-1]:
        if isinstance(node, list):
            node = node[int(k)]
        else:
            node = node.get(k) or node[int(k)] if str(k).isdigit() else node.get(k)
        if node is None: return False
    key = path[-1]
    if isinstance(node, list):
        idx = int(key); s = node[idx]
    else:
        s = node.get(key)
    if s is None or old not in str(s):
        return False
    node[idx] = str(s).replace(old, new) if isinstance(node, list) else s.replace(old, new)
    return True

def check(d, *paths):
    ok = 0
    for p in paths: ok += rep(d, p, *p[-3:]) if False else 0
    return ok

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--content", default="content")
    a = ap.parse_args()
    results = []

    def load(name):
        d = json.load(open(os.path.join(a.content, name), encoding="utf-8"))
        return d

    def save(name, d):
        json.dump(d, open(os.path.join(a.content, name), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    # ---- 1.3.6 政府失灵成因表 ----
    d = load("1.3.6-government-intervention.json")
    for t in d["key_tables"]:
        if "Sources of government failure" in (t.get("title") or {}).get("en", ""):
            t["rows"] = [
                ["信息缺口 Information gaps", "政府缺乏设定最优干预的信息", "税收定错水平"],
                ["缺乏激励 Lack of incentives", "公共供给无利润动机", "国企低效"],
                ["意外后果 Unintended consequences", "干预引发次生负面效应", "租金管制减少房源、走私"],
                ["行政成本过高 Excessive admin costs", "执行成本超过福利收益", "庞大监管机构"],
                ["道德风险 Moral hazard", "兜底救助诱发过度冒险", "对银行的隐性担保"],
                ["拓展：监管俘获/政治私利（Unit 3）", "监管者被行业俘获", "金融危机前的宽松监管"],
            ]
            results.append("1.3.6 政府失灵成因表 ✓")
    save("1.3.6-government-intervention.json", d)

    # ---- 2.3.1: RPI / 失业类型表 / Claimant Count / checklist 补充 ----
    d = load("2.3.1-measures-of-economic-performance.json")
    for c in d["concepts"]:
        if "Inflation" in c["title"]["en"]:
            c["body_en"] = c["body_en"].replace("measured by the CPI (and RPI)", "measured by the CPI (with the producer price index as a forward-looking indicator)")
            c["body_zh"] = c["body_zh"].replace("用 CPI（及 RPI）度量", "用 CPI 度量（生产者价格指数 PPI 为前瞻指标）")
    d["spec_checklist"][1]["en"] = d["spec_checklist"][1]["en"].replace("CPI/RPI", "CPI (and the producer price index as a forward indicator)")
    d["spec_checklist"][1]["zh"] = d["spec_checklist"][1]["zh"].replace("CPI/RPI 度量", "CPI 度量（PPI 为前瞻指标）")
    for t in d["key_tables"]:
        if "Types of unemployment" in (t.get("title") or {}).get("en", ""):
            t["rows"] = [
                ["摩擦性 Frictional", "换工作的正常时间差", "信息平台、无需干预"],
                ["结构性 Structural", "技能/产业/地区错配", "再培训、流动性、供给侧政策"],
                ["周期性 Cyclical", "总需求不足（衰退）", "财政/货币扩张"],
                ["季节性 Seasonal", "行业淡旺季", "就业多元化、弹性用工"],
                ["古典/实际工资 Classical (real-wage)", "工资高于均衡（工会/最低工资）", "工资弹性、供给侧改革"],
            ]
    for c in d["concepts"]:
        if "Unemployment" in c["title"]["en"]:
            c["body_en"] = c["body_en"].replace("Measured by the Claimant Count (benefit claims) or the ILO/LFS survey (actively seeking work).",
                "Measured by the ILO definition — those actively seeking work in the last four weeks (the Claimant Count of benefit claims is a UK-specific alternative — extension).")
            c["body_zh"] = c["body_zh"].replace("度量：申领人数（福利申领）或 ILO/劳动力调查（积极求职）。",
                "度量：ILO 定义——过去四周内积极求职者（福利申领人数为英国本土口径——拓展）。")
            c["body_en"] = c["body_en"].replace("hysteresis (skills erode, making cyclical unemployment structural)",
                "hysteresis — long-term unemployment erodes skills, making cyclical unemployment persist (a consequence, not a separate type)")
            c["body_zh"] = c["body_zh"].replace("滞后效应（技能退化使周期性失业变为结构性）",
                "滞后效应——长期失业侵蚀技能，使周期性失业持续（是后果而非独立类型）")
    d["spec_checklist"][1]["en"] += " Also: disinflation vs deflation."
    d["spec_checklist"][1]["zh"] += " 另注意：反通胀 vs 通缩的区别。"
    d["spec_checklist"][2]["en"] += " Related: underemployment and economic inactivity."
    d["spec_checklist"][2]["zh"] += " 相关：不充分就业与经济不活跃。"
    save("2.3.1-measures-of-economic-performance.json", d)
    results.append("2.3.1 RPI/失业表/度量口径/清单补充 ✓")

    # ---- 1.3.1: PPF 负增长措辞 / 交叉引用 / 清单补充 ----
    d = load("1.3.1-introductory-concepts.json")
    for c in d["concepts"]:
        if "PPF" in c["title"]["en"] and "Production" in c["title"]["en"]:
            c["body_en"] = c["body_en"].replace("SHIFTING IN = negative growth (disasters, war, capital destruction).",
                "SHIFTING IN = a fall in productive potential (disasters, war, capital destruction).")
            c["body_zh"] = c["body_zh"].replace("内移=负增长（灾害、战争、资本破坏）。",
                "内移=生产潜力下降（灾害、战争、资本破坏）。")
            c["hook"] = c["hook"].replace("Growth shifts, Possible vs unobtainable.", "Growth shifts, Possible vs unobtainable. (Inward shift = lost POTENTIAL, not 'negative growth'.)")
    for t in d["key_tables"]:
        for r in t["rows"]:
            r[0] = r[0].replace("Inward shift 内移", "Inward shift 内移")
            r[1] = r[1].replace("Negative growth 负增长", "Lost productive potential 生产潜力下降")
    for i, conn in enumerate(d["connections"]):
        if "economies of scale (3.3.2)" in conn["en"]:
            d["connections"][i]["en"] = conn["en"].replace("(3.3.2)", "(3.3.1 成长动机 / 3.3.2 成本曲线)")
            d["connections"][i]["zh"] = conn["zh"].replace("（3.3.2）", "（3.3.1 成长动机 / 3.3.2 成本曲线）")
    d["spec_checklist"].append({"ref": "⑦", "en": "Extension: free goods vs economic goods; renewable vs non-renewable resources.", "zh": "拓展：免费品 vs 经济品；可再生 vs 不可再生资源。"})
    save("1.3.1-introductory-concepts.json", d)
    results.append("1.3.1 PPF 措辞/交叉引用/清单补充 ✓")

    # ---- 1.3.4: 税收归宿表区分度 ----
    d = load("1.3.4-price-determination.json")
    for t in d["key_tables"]:
        if "Tax incidence" in (t.get("title") or {}).get("en", ""):
            for r in t["rows"]:
                if r[0].startswith("供给缺乏弹性"): r[2] = "较高（数量降幅小）"
                if r[0].startswith("供给富有弹性"): r[2] = "较低（数量降幅大）"
    save("1.3.4-price-determination.json", d)
    results.append("1.3.4 税收归宿表 ✓")

    # ---- 2.3.6: 2% 目标 / 清单补充 ----
    d = load("2.3.6-macroeconomic-objectives-and-policies.json")
    d["concepts"][0]["body_en"] = d["concepts"][0]["body_en"].replace("low and stable inflation (~2%)", "low and stable inflation")
    d["concepts"][0]["body_zh"] = d["concepts"][0]["body_zh"].replace("低而稳定的通胀（约 2%）", "低而稳定的通胀")
    d["spec_checklist"][0]["en"] += " Including a balanced government budget."
    d["spec_checklist"][0]["zh"] += " 含政府预算平衡。"
    d["spec_checklist"][2]["en"] += " Monetary tools also include changes in lending criteria and reserve requirements; know the central bank's functions (incl. lender of last resort)."
    d["spec_checklist"][2]["zh"] += " 货币工具还包括贷款标准与准备金要求调整；掌握央行职能（含最后贷款人）。"
    save("2.3.6-macroeconomic-objectives-and-policies.json", d)
    results.append("2.3.6 通胀目标/清单补充 ✓")

    # ---- 1.3.2: PES 计算题换 PED 计算题 + 清单补充 ----
    d = load("1.3.2-consumer-behaviour-and-demand.json")
    for i, e in enumerate(d["exam_corner"]):
        if "price elasticity of supply" in e["question"]["en"]:
            d["exam_corner"][i] = {
                "tier": "Data response · Section B · 4 marks", "marks": 4,
                "question": {
                    "en": "A 12% rise in the price of cinema tickets causes an 18% fall in the quantity demanded. Calculate the price elasticity of demand. Show your workings.",
                    "zh": "电影票价格上涨 12% 使需求量下降 18%。计算需求价格弹性并展示步骤。"},
                "answer": {
                    "en": "PED = %ΔQD ÷ %ΔP = −18% ÷ +12% = −1.5, so |PED| = 1.5 → price elastic (formula 1, calculation 2, interpretation 1).",
                    "zh": "PED = %ΔQD ÷ %ΔP = −18% ÷ +12% = −1.5，|PED|=1.5 → 富有价格弹性（公式 1 分、计算 2 分、解读 1 分）。"}}
    d["spec_checklist"].append({"ref": "④", "en": "Extension: diminishing marginal utility; advertising/branding and framing effects as demand shifters.", "zh": "拓展：边际效用递减；广告/品牌与框架效应作为需求移动因素。"})
    save("1.3.2-consumer-behaviour-and-demand.json", d)
    results.append("1.3.2 PES题换PED题/清单补充 ✓")

    # ---- 3.3.1: 清单补充 ----
    d = load("3.3.1-types-and-sizes-of-businesses.json")
    d["spec_checklist"][1]["en"] += " Size measures per spec: small vs large firms (e.g. SMEs below 500 employees)."
    d["spec_checklist"][1]["zh"] += " 考纲口径：小企业与大型企业（如 SME 低于 500 人）。"
    d["spec_checklist"][2]["en"] += " Also: demergers, joint ventures, state-owned enterprises, not-for-profit organisations."
    d["spec_checklist"][2]["zh"] += " 另含：拆分（demerger）、合资、国有企业、非营利组织。"
    save("3.3.1-types-and-sizes-of-businesses.json", d)
    results.append("3.3.1 清单补充 ✓")

    # ---- 3.3.2: 清单补充 + 措辞 ----
    d = load("3.3.2-revenue-costs-and-profits.json")
    d["spec_checklist"][2]["en"] += " Including external economies of scale."
    d["spec_checklist"][2]["zh"] += " 含外部规模经济。"
    d["spec_checklist"][3]["en"] += " Include losses and short-run vs long-run shutdown conditions."
    d["spec_checklist"][3]["zh"] += " 含亏损与短期/长期停业条件。"
    for c in d["concepts"]:
        if "Profit" in c["title"]["en"]:
            c["body_en"] = c["body_en"].replace("profit maximisation needs MR ≥ MC", "profit maximisation requires MC = MR")
    save("3.3.2-revenue-costs-and-profits.json", d)
    results.append("3.3.2 清单补充 ✓")

    # ---- 3.3.3: kinked demand 标拓展 / 清单补充 / 表格措辞 ----
    d = load("3.3.3-market-structures-and-contestability.json")
    for c in d["concepts"]:
        if "Four market" in c["title"]["en"]:
            c["body_en"] = c["body_en"].replace("game theory (kinked demand curve: rivals match price cuts, not price rises)",
                "game theory (the kinked demand curve — rivals match price cuts but not rises — is a pre-2018 model; treat as extension)")
            c["body_zh"] = c["body_zh"].replace("博弈论（折弯需求曲线：对手跟进降价、不跟进涨价）",
                "博弈论（折弯需求曲线——对手跟进降价、不跟进涨价——为 2018 年前旧模型，作拓展了解）")
    d["spec_checklist"][2]["en"] += " Extension: natural monopoly; third-degree price discrimination."
    d["spec_checklist"][2]["zh"] += " 拓展：自然垄断；三级价格歧视。"
    for t in d["key_tables"]:
        for r in t["rows"]:
            for j, c in enumerate(r):
                if "动态✗" in c: r[j] = c.replace("动态✗", "动态弱")
    save("3.3.3-market-structures-and-contestability.json", d)
    results.append("3.3.3 kinked 标注/清单补充 ✓")

    # ---- 3.3.5: IAL 工具箱清单 ----
    d = load("3.3.5-government-intervention.json")
    d["spec_checklist"][0]["en"] += " IAL toolkit: price regulation, profit regulation, quality standards, performance targets, referral to regulators, merger legislation (CMA used here as a UK example; the spec cites EU/US authorities)."
    d["spec_checklist"][0]["zh"] += " IAL 工具箱：价格监管、利润监管、质量标准、绩效目标、移送监管机构、并购立法（本文 CMA 为英国示例；考纲引用欧盟/美国机构）。"
    save("3.3.5-government-intervention.json", d)
    results.append("3.3.5 工具箱清单 ✓")

    # ---- 4.3.1: 无根脚 措辞 ----
    d = load("4.3.1-causes-and-effects-of-globalisation.json")
    for c in d["concepts"]:
        c["body_en"] = c["body_en"].replace("footloose multinational corporations", "geographically mobile multinational corporations")
        c["body_zh"] = c["body_zh"].replace("无根脚跨国公司", "不受地域束缚的跨国公司")
    for c in d["concepts"]:
        c["body_en"] = c["body_en"].replace("footloose capital disciplines tax and regulation", "geographically mobile capital disciplines tax and regulation")
        c["body_zh"] = c["body_zh"].replace("无根脚资本约束税收与监管", "不受地域束缚的资本约束税收与监管")
    save("4.3.1-causes-and-effects-of-globalisation.json", d)
    results.append("4.3.1 措辞 ✓")

    # ---- 4.3.2: 比较优势假设补 perfect knowledge ----
    d = load("4.3.2-trade-and-the-global-economy.json")
    d["concepts"][0]["body_en"] = d["concepts"][0]["body_en"].replace("no transport costs, perfect factor mobility, constant returns, no trade barriers",
        "no transport costs, perfect knowledge, perfect factor mobility, constant returns, no trade barriers")
    d["concepts"][0]["body_zh"] = d["concepts"][0]["body_zh"].replace("无运输成本、要素完全流动、规模报酬不变、无贸易壁垒",
        "无运输成本、信息完全、要素完全流动、规模报酬不变、无贸易壁垒")
    save("4.3.2-trade-and-the-global-economy.json", d)
    results.append("4.3.2 假设补充 ✓")

    # ---- 4.3.4: poverty trap 标拓展 + 政策归属说明 ----
    d = load("4.3.4-poverty-and-inequality.json")
    for c in d["concepts"]:
        if "Poverty" in c["title"]["en"]:
            c["body_en"] = c["body_en"].replace("and the POVERTY TRAP —",
                "and the POVERTY TRAP (extension concept) —")
            c["body_zh"] = c["body_zh"].replace("以及贫困陷阱——", "以及贫困陷阱（拓展概念）——")
    d["spec_checklist"].append({"ref": "③", "en": "Extension note: anti-poverty policies are examined mainly under 4.3.5 (the role of the state) — this section focuses on measures and causes.", "zh": "拓展说明：减贫政策主要在 4.3.5（国家角色）考查——本节聚焦度量与成因。"})
    save("4.3.4-poverty-and-inequality.json", d)
    results.append("4.3.4 拓展标注 ✓")

    # ---- 4.3.5: checklist④ 修正 ----
    d = load("4.3.5-the-role-of-the-state-in-the-macroeconomy.json")
    for i, s in enumerate(d["spec_checklist"]):
        if s["ref"] == "④":
            d["spec_checklist"][i]["en"] = "Macroeconomic policies in a global context: interdependence, coordination; controlling TNCs (transfer pricing); problems facing policy makers."
            d["spec_checklist"][i]["zh"] = "全球化背景下的宏观政策：相互依存、协调；对跨国公司的控制（转移定价）；政策制定者面临的问题。"
    save("4.3.5-the-role-of-the-state-in-the-macroeconomy.json", d)
    results.append("4.3.5 checklist④ 修正 ✓")

    # ---- 4.3.6: 清单补充 ----
    d = load("4.3.6-growth-and-development-in-developing-emerging-and-developed-economies.json")
    d["spec_checklist"][1]["en"] += " Include: foreign currency gap, capital flight, access to credit, infrastructure; theories named in the spec: Prebisch-Singer (declining terms of trade), Harrod-Domar (capital gap)."
    d["spec_checklist"][1]["zh"] += " 含：外汇缺口、资本外逃、信贷可及性、基础设施；考纲命名的理论：普雷维什-辛格（贸易条件恶化）、哈罗德-多马（资本缺口）。"
    d["spec_checklist"][2]["en"] += " Interventionist strategies also include: joint ventures with TNCs, buffer stock schemes."
    d["spec_checklist"][2]["zh"] += " 干预主义战略另含：与跨国公司合资、缓冲库存计划。"
    save("4.3.6-growth-and-development-in-developing-emerging-and-developed-economies.json", d)
    results.append("4.3.6 清单补充 ✓")

    print("[audit-fix2] 完成:")
    for r in results: print("  ", r)

if __name__ == "__main__":
    main()
