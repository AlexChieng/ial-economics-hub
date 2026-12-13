# Economics网站项目 · A-Level 经济学学习平台

> 项目根目录：`/Users/zhan/Downloads/anna/Harrow Beijign/economics/Economics网站项目/`
> 目标：把参考站（IGCSE 双语复习站）的模式延续到 Edexcel IAL Economics，建成四大模块学习网站。

## 已确认的决策（2026-12-13，全部 10 项已定）

1. **考纲版本**：Edexcel IAL 2018 版（章节树已定稿，见 02 文档）；
2. **真题年限口径**：只用本地已确认的 2019–2026（8 学年），**不搜集网络来源**；
3. **访问权限**：全公开、无需账号；**禁止下载任何文件**——真题全部网页化在线浏览；
4. **题库形态（v2）**：**去掉所有参考答案，每题只保留 题目 + 年份标号 + 分值**；
5. **语言**：维持 EN / EN+中文 双档切换；
6. **托管**：**GitHub Pages / Vercel**（免费，见《07-部署指南.md》）；
7. **品牌**：沿用参考站 harrow 米色学术视觉；
8. **新闻源**：经济学人 + FT + BBC + WSJ（**英文源，无中文源**）；前三个部署到 GitHub 后自动启用；
9. **竞赛范围**：初版 7 项赛事；
10. **教师后台**：一期脚本重建内容，二期再做 CMS。

## 四大模块状态

| # | 模块 | 状态 | 关键产物 |
| --- | --- | --- | --- |
| ① | 章节复习手册 Booklet | 🟢 **全考纲 23/23 节 draft + 可浏览网页** | `content/*.json`（4 单元全量）、`06-复习手册demo.html`、`scripts/build_booklet.py` |
| ② | 章节真题库 Question Bank | 🟢 **44 主题纯题目库（无答案版）+ 总库网页**（1,129 题 / 528 带年份标号） | `05-真题题库总库.html`、`04-真题题库demo.html`、`data/questions/*.json`、`scripts/{build_questions,batch_questions,build_total_bank,build_web_preview,review_sample}.py` |
| ③ | 财经新闻室 News | 🟢 管线可用（真数据） | `data/news/news-latest.json`、`scripts/fetch_news.py` |
| ④ | 竞赛中心 Competitions | 🟢 结构化数据完成 | `data/competitions.json`（7 项赛事 + 备赛路径） |

## 文档与原型

**🌐 站点入口：双击 [index.html](index.html) 打开全站**（四大模块互链，静态站可直接部署到任意托管）。

- [index.html](index.html) — **门户首页**（四大模块入口 + 实时统计）
- [06-复习手册demo.html](06-复习手册demo.html) — **全考纲 23 节双语复习手册**（11 组件渲染、双语切换、进度保存、关联真题、支持 `#节号` 深链）
- [05-真题题库总库.html](05-真题题库总库.html) — **全 44 主题总题库**（1,129 题；题目+年份+分值；无答案；禁下载）
- [07-财经新闻室.html](07-财经新闻室.html) — 新闻页（真数据驱动；考点标签 → 复习手册深链）
- [08-竞赛中心.html](08-竞赛中心.html) — 竞赛页（7 项赛事；备赛路径 → 复习手册深链）
- [04-真题题库demo.html](04-真题题库demo.html) — 单主题题库示例（Elasticities，78 题）
- [03-网站原型.html](03-网站原型.html) — 早期原型（IA 演示，已由正式页取代）

文档：
- [00-参考网站调研报告.md](00-参考网站调研报告.md) — 参考站逆向调研
- [01-产品架构与开发方案.md](01-产品架构与开发方案.md) — **核心方案**（决策清单已更新）
- [02-IAL考纲章节体系总表.md](02-IAL考纲章节体系总表.md) — 4 单元 23 节完整章节树 + 题库/讲义映射
- [06-教师审校清单.md](06-教师审校清单.md) — 题库题目/年份/分值抽检 + 内容审校 SOP（v2）
- [07-部署指南.md](07-部署指南.md) — 部署准备、四种托管方案（GitHub Pages/Vercel、国内 OSS、学校服务器/智谱空间）、上线运营与合规提醒
- [08-上线检查单.md](08-上线检查单.md) — 从审校回填到上线验收的完整清单（5 阶段打勾执行）
- [09-内容审计报告汇总.md](09-内容审计报告汇总.md) — 子代理双审结果：20 项已修正 + 4 项待教师确认
- [审校工作簿.xlsx](审校工作簿.xlsx) — **教师审校 Excel**：①题库抽检（261 抽样题，可直接批注）②内容审校（23 节清单）
- [deploy/github-actions-news-update.yml.example](deploy/github-actions-news-update.yml.example) — GitHub Pages 新闻每日自动更新模板

## 目录结构

```
Economics网站项目/
├── content/                  # 模块一内容（schema 见 content/schema.md）
│   ├── schema.md
│   └── *.json                # 17 节双语复习内容（1.3.1–3.3.5，draft）
├── data/
│   ├── questions/            # 模块二纯题目库（无答案：题目+年份+分值）
│   │   ├── *.json            # 44 个主题 × 1,129 题
│   │   └── index.json        # 汇总索引（分单元统计）
│   ├── questions-paired-archive/  # 旧配对数据（含答案，已归档不再使用）
│   ├── competitions.json     # 模块四竞赛数据
│   └── news/news-latest.json # 模块三新闻
├── scripts/
│   ├── build_questions.py        # ★ 纯题目库构建（题目+年份+分值，无答案）
│   ├── batch_questions.py        # ★ 44 主题批量构建
│   ├── build_total_bank.py       # ★ 总题库网页（无答案版）
│   ├── build_web_preview.py      # ★ 单主题题库网页（无答案版）
│   ├── build_booklet.py          # ★ 复习手册网页（content JSON → HTML）
│   ├── build_question_bank.py    # 旧配对管线（已归档，保留参考）
│   ├── batch_bank.py             # 旧批量配对（已归档，保留参考）
│   ├── tag_questions.py          # 真题切题（早期版）
│   ├── review_sample.py          # 审校抽样导出
│   └── fetch_news.py             # 新闻抓取 + 考点雷达
└── (6 份文档 + 3 个 HTML)
```

## 脚本用法

```bash
# 纯题目库（单主题：题目+年份+分值，无答案）
python3 scripts/build_questions.py --que "<题目册.pdf>" \
  --section "1.3.2" --topic "..." --out data/questions/<slug>.json

# 批量构建全部 44 主题
python3 scripts/batch_questions.py --dir "../Economics-Topic pastpapers-分类练习" --outdir data/questions

# 生成总题库网页（无答案版）
python3 scripts/build_total_bank.py --dir data/questions --out 05-真题题库总库.html

# 生成复习手册网页（content JSON → HTML）
python3 scripts/build_booklet.py --dir content --out 06-复习手册demo.html

# 新闻抓取（多源 RSS → 考点标签 → JSON）
python3 scripts/fetch_news.py --out data/news/news-latest.json
```

## 已验证的结论与已知限制

1. **纯题目库全量完成**：44 主题 / **1,129 题** / 528 题带年份标号（47%）。分单元：U1 301 / U2 361 / U3 298 / U4 169。
2. **年份标号说明**：题册汇编自旧考纲卷，无官方考季标签（已实测无法与 2019–2026 原卷匹配）；年份 = 题目数据情境年份（如 2016–2017），未出现的标「年份未标」。若老师能提供 2007–2018 旧卷，可升级为精确考季标注。
3. **题目文本限制**：图表类题目图片无法文本识别（只保留文字部分）；部分 MCQ 选项与题干粘连；乱码层/表格行/Extract 行号噪声已过滤大部分。
4. **新闻管线**：当前网络可达 WSJ Markets/World、华尔街见闻、36氪；The Economist/FT/BBC 已配置，部署海外后自动启用。考点雷达 v0 已能自动打章节标签。

## 待办（下一轮）

- [x] ~~内容/题库一致性校验 + 每节真题覆盖报告~~（23/23 节 × 23/23 覆盖，0 问题）
- [x] ~~教师审校 Excel 工作簿 + GitHub Actions 模板~~（审校工作簿.xlsx / deploy/）
- [ ] 教师按工作簿执行审校 → 23 节内容 reviewed、题库批注回填
- [ ] 剩余 6 项决策确认（语言/托管/品牌/新闻源/竞赛范围/CMS，见方案文档第十节）
- [ ] 决策确认后：按部署指南正式上线
