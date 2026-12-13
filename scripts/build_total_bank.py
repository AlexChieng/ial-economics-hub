#!/usr/bin/env python3
"""
总题库网页构建器 v2（不含答案）: 合并 data/questions/*.json → 单文件总题库页
用法: python3 build_total_bank.py --dir data/questions --out 05-真题题库总库.html
形态（按老师要求）: 每题只显示 题目 + 年份标号 + 分值; 无参考答案; 全在线、无下载入口
"""
import json, argparse, os

TPL = """<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>真题题库总库 · Edexcel IAL Economics（题目+年份+分值）</title>
<style>
:root{--cream:#f6f1e5;--paper:#fdfbf5;--navy:#1c2e3f;--gold:#b4893c;--wine:#7d2333;--line:#e3dac8;--muted:#6b6355;--green:#2e7d4f}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Georgia,'Times New Roman','Songti SC',serif;background:linear-gradient(180deg,var(--cream),var(--paper) 300px);color:var(--navy);line-height:1.65}
.wrap{max-width:1020px;margin:0 auto;padding:0 18px}
header{position:sticky;top:0;z-index:50;background:rgba(253,251,245,.93);backdrop-filter:blur(6px);border-bottom:1px solid var(--line)}
.hd{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:10px 18px;max-width:1020px;margin:0 auto}
.logo{font-weight:700;font-size:18px}.logo small{display:block;font-weight:400;font-size:11px;color:var(--muted)}
.back{color:var(--wine);text-decoration:none;font-size:13px}
.hero{padding:26px 0 8px}.hero h1{font-size:24px}.hero p{color:var(--muted);font-size:14px;margin-top:5px}
.pills{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.pill{display:inline-block;background:var(--navy);color:#fff;border-radius:16px;padding:4px 13px;font-size:12px}
.pill.g{background:var(--green)}.pill.w{background:var(--wine)}.pill.o{background:var(--gold)}
.note{background:#fdf3e3;border:1px solid #eadfbe;border-radius:10px;padding:10px 14px;font-size:13px;margin:12px 0}
.filters{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}
.filters select,.filters input{font:inherit;font-size:13px;padding:6px 10px;border:1px solid var(--line);border-radius:8px;background:#fff}
.filters input[type=search]{flex:1;min-width:170px}
.th{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin:18px 0 4px}
.qcard{background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin:12px 0}
.qhead{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:6px}
.qno{font-weight:700;font-size:14px;color:var(--wine)}
.chip{display:inline-block;background:#f2ecdd;border:1px solid var(--line);border-radius:12px;padding:1px 9px;margin-left:5px;font-size:11px;color:var(--muted)}
.chip.yr{background:#fdf3e3;border-color:#eadfbe;color:#8a6a1f}
.stem{font-size:14px;white-space:pre-line}
.part{margin:10px 0;padding:10px 13px;background:#faf7ef;border:1px solid var(--line);border-radius:9px}
.part .ph{font-weight:600;font-size:13px;margin-bottom:4px}
.part .pt{font-size:14px;white-space:pre-line}
footer{border-top:1px solid var(--line);margin-top:26px;padding:20px 18px 40px;text-align:center;color:var(--muted);font-size:12px}
</style>
</head>
<body>
<header><div class="hd">
  <div class="logo">📚 真题题库总库 · IAL Economics<small>题目 + 年份标号 + 分值 · 在线浏览 · 本页不提供任何下载</small></div>
  <a class="back" href="index.html">🏠 首页</a>
</div></header>
<div class="wrap">
  <div class="hero">
    <h1>按章节练 · Edexcel IAL Economics 真题总库</h1>
    <p>44 个主题册（对应考纲 4 单元）· 按老师要求：只保留题目、年份标号与分值</p>
    <div class="pills">
      <span class="pill">共 {{total}} 题</span>
      <span class="pill g">{{with_year}} 题带年份标号</span>
      <span class="pill">覆盖 {{topics}} 个主题</span>
      <span class="pill w">⚠ 仅供在线浏览 · 禁止下载/转载</span>
    </div>
    <div class="note">💡 年份标号 = 题目数据情境中出现的年份（如 2016–2017）；题册汇编自旧考纲卷，无官方考季标签，未出现的标「年份未标」。分值 = 子题分值合计。本页不含参考答案。</div>
  </div>
  <div class="filters">
    <select id="fTopic"><option value="">全部主题（按节）</option>{{topic_opts}}</select>
    <select id="fUnit"><option value="">全部单元</option><option>Unit 1</option><option>Unit 2</option><option>Unit 3</option><option>Unit 4</option></select>
    <select id="fType"><option value="">全部题型</option><option value="MCQ">选择题为主</option><option value="SAQ">简答为主</option></select>
    <input type="search" id="q" placeholder="🔍 搜索题干关键词">
  </div>
  <div id="list"></div>
</div>
<footer>A-Level Economics Hub · 总题库 demo（数据内嵌 · 无需服务器）<br>版权声明：题目版权归 Pearson Edexcel 所有，本页仅供学生学习使用，禁止下载、复制与传播。</footer>
<script>
const BANK = {{data}};
const $=s=>document.querySelector(s);
function esc(s){return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function qtype(q){
  const x=(q.stem+' '+(q.parts||[]).map(p=>p.text).join(' '));
  return /[\\n\\s][A-D][\\s\\-–—]/.test(x)&&/[\\n\\s][A-D][\\s\\-–—]/.test(x.replace(/[\\n\\s][A-D][\\s\\-–—]/,''))?'MCQ':'SAQ';
}
function render(){
  const ft=$('#fTopic').value, fu=$('#fUnit').value, fy=$('#fType').value, kw=$('#q').value.toLowerCase();
  const box=$('#list');box.innerHTML='';let shown=0;
  BANK.topics.forEach(T=>{
    if(ft && T.meta.slug!==ft) return;
    if(fu && T.meta.section.split('.')[0]!==fu.slice(-1)) return;
    T.questions.forEach(q=>{
      const hay=(q.stem+' '+(q.parts||[]).map(p=>p.text).join(' ')).toLowerCase();
      if(kw && !hay.includes(kw)) return;
      const t=qtype(q);
      if(fy && t!==fy) return;
      shown++;
      const yr=q.year_label?'<span class="chip yr">📅 '+esc(q.year_label)+'</span>':'<span class="chip">年份未标</span>';
      const parts=(q.parts&&q.parts.length?q.parts:[{letter:'',text:'',marks:null}]).map(p=>{
        const pt=p.text||q.stem;
        return '<div class="part"><div class="ph">'+ (p.letter?'('+p.letter+') ':'') +'<span class="chip">'+(p.marks!=null?p.marks+' 分':'分值待核')+'</span></div>'
          +'<div class="pt">'+esc(pt)+'</div></div>';
      }).join('');
      if(shown%25===1){
        box.insertAdjacentHTML('beforeend','<div class="th"><b>'+esc(T.meta.section)+' · '+esc(T.meta.topic)+'</b><span class="chip">'+T.questions.length+' 题</span></div>');
      }
      box.insertAdjacentHTML('beforeend','<div class="qcard"><div class="qhead"><span class="qno">Q'+q.question_no+(q.paper_section&&q.paper_section!=='?'?' · Section '+q.paper_section:'')+'</span>'
        +'<span><span class="chip">'+esc(T.meta.section)+'</span><span class="chip">'+t+'</span><span class="chip">'+(q.marks_total||'?')+' 分</span>'+yr+'</span></div>'
        +'<div class="stem">'+esc(q.stem)+'</div>'+parts+'</div>');
    });
  });
  box.insertAdjacentHTML('beforeend','<div style="text-align:center;color:var(--muted);font-size:12px;padding:12px">— 显示 '+shown+' 题 —</div>');
}
['fTopic','fUnit','fType'].forEach(id=>{document.getElementById(id).onchange=render});
$('#q').oninput=render;
render();
</script>
</body>
</html>
"""

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", default="data/questions")
    ap.add_argument("--out", default="05-真题题库总库.html")
    a = ap.parse_args()
    topics = []
    for f in sorted(os.listdir(a.dir)):
        if f in ("index.json", "quality-report.json") or not f.endswith(".json"): continue
        d = json.load(open(os.path.join(a.dir, f), encoding="utf-8"))
        wy = sum(1 for q in d["questions"] if q.get("year_label"))
        topics.append({"meta": {"slug": f[:-5], "section": d["section"], "topic": d["topic"],
                                "count": d["count"], "with_year": wy},
                       "questions": d["questions"]})
    total = sum(t["meta"]["count"] for t in topics)
    wy = sum(t["meta"]["with_year"] for t in topics)
    opts = "".join(f'<option value="{t["meta"]["slug"]}">{t["meta"]["section"]} · {t["meta"]["topic"]}（{t["meta"]["count"]}题）</option>' for t in topics)
    page = (TPL.replace("{{total}}", str(total)).replace("{{with_year}}", str(wy))
               .replace("{{topics}}", str(len(topics))).replace("{{topic_opts}}", opts)
               .replace("{{data}}", json.dumps({"topics": topics}, ensure_ascii=False)))
    with open(a.out, "w", encoding="utf-8") as f:
        f.write(page)
    print(f"[total-bank] {len(topics)} 主题 / {total} 题 / {wy} 带年份 → {a.out} ({len(page)//1024} KB)")

if __name__ == "__main__":
    main()
