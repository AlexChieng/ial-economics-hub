# 内容 Schema（模块一 · 知识点页生产格式）

每个知识点一个 JSON 文件，放在 `content/` 下，命名 `节号-英文名.json`。
站点渲染层直接消费此 JSON（原型 03 的样章即此 schema 的 HTML 呈现）。

```jsonc
{
  "id": "1.3.2",                          // 节号（IAL 考纲）
  "unit": "Unit 1",
  "paper_code": "WEC11/01",
  "section_no": "1.3.2",
  "title": {"en": "Consumer behaviour and demand", "zh": "消费者行为与需求"},
  "shortest_way": {"en": "...", "zh": "..."},          // 组件1 最短理解路径
  "spec_checklist": [{"ref": "①", "en": "...", "zh": "..."}], // 组件2 考纲清单
  "concepts": [                                          // 组件3 概念精讲
    {"title": {"en": "...", "zh": "..."}, "ref": "①",
     "body_en": "...", "body_zh": "...", "hook": "..."}  // hook=组件5 记忆钩子
  ],
  "key_tables": [                                        // 组件4 关键表格
    {"title": {"en": "...", "zh": "..."},
     "headers": ["...", "..."], "rows": [["...", "..."]]}
  ],
  "diagram": {                                           // 组件7 互动图表（可选）
    "type": "ppf|demand|adas|costs|lorenz",
    "states": ["base", "out", "in"],
    "caption": {"en": "...", "zh": "..."}
  },
  "connections": [{"en": "...", "zh": "..."}],           // 组件8 知识联系
  "key_terms": [                                         // 组件9 核心术语
    {"en": "...", "zh": "...", "def_en": "...", "def_zh": "..."}
  ],
  "exam_corner": [                                       // 组件10 考题链接
    {"tier": "MCQ · 4 marks", "marks": 4,
     "question": {"en": "...", "zh": "..."},
     "answer": {"en": "...", "zh": "..."}}
  ],
  "quick_fire": [                                        // 组件11 快问快答
    {"q_en": "...", "q_zh": "...", "a_en": "...", "a_zh": "..."}
  ],
  "related_questions": ["data/questions/elasticities-1.2.3-1.2.5.json"], // 关联模块二打标数据
  "source": {"textbook": "教材/AS ECONOMICS STUDENT BOOK 1.pdf", "note": "改写自教材/讲义，须教师审校"},
  "status": "draft"                                      // draft → reviewed(教师审校) → live
}
```

**状态流转**：draft（AI 初稿）→ reviewed（教师审校）→ live（上线）。
**生产 SOP**：见《01-产品架构与开发方案.md》第六节（取骨→拆肉→AI 初稿→教师审校→入库）。
