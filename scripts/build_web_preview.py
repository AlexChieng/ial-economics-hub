#!/usr/bin/env python3
"""
单主题题库网页构建器 v2（不含答案）: 题库 JSON → 单文件网页
用法: python3 build_web_preview.py --bank data/questions/<slug>.json --out 04-真题题库demo.html
形态: 题目 + 年份标号 + 分值; 无答案; 无下载入口
"""
import json, argparse

TPL = """<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>真题题库 · {{topic}}（题目+年份+分值）</title>
<style>
:root{--cream:#f6f1e5;--paper:#fdfbf5;--navy:#1c2e3f;--gold:#b4893c;--wine:#7d2333;--line:#e3dac8;--muted:#6b6355;--green:#2e7d4f}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Georgia,'Times New Roman','Songti SC',serif;background:linear-gradient(180deg,var(--cream),var(--paper) 260px);color:var(--navy);line-height:1.65}
.wrap{max-width:980px;margin:0 auto;padding:0 18px}
header{position:sticky;top:0;z-index:50;background:rgba(253,251,245,.93);backdrop-filter:blur(6px);border-bottom:1px solid var(--line)}
.hd{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:10px 18px;max-width:980px;margin:0 auto}
.logo{font-weight:700;font-size:18px}.logo small{display:block;font-weight:400;font-size:11px;color:var(--muted)}
.back{color:var(--wine);text-decoration:none;font-size:13px}
.hero{padding:30px 0 10px}.hero h1{font-size:24px}.hero p{color:var(--muted);font-size:14px;margin-top:6px}
.pills{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.pill{display:inline-block;background:var(--navy);color:#fff;border-radius:16px;padding:4px 13px;font-size:12px}
.pill.g{background:var(--green)}.pill.w{background:var(--wine)}
.note{background:#fdf3e3;border:1px solid #eadfbe;border-radius:10px;padding:10px 14px;font-size:13px;margin:12px 0}
.filters{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}
.filters select,.filters input{font:inherit;font-size:13px;padding:6px 10px;border:1px solid var(--line);border-radius:8px;background:#fff}
.filters input[type=search]{flex:1;min-width:180px}
.qcard{background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px 18px;margin:14px 0}
.qhead{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.qno{font-weight:700;font-size:15px;color:var(--wine)}
.chip{display:inline-block;background:#f2ecdd;border:1px solid var(--line);border-radius:12px;padding:1px 9px;margin-left:5px;font-size:11px;color:var(--muted)}
.chip.yr{background:#fdf3e3;border-color:#eadfbe;color:#8a6a1f}
.stem{font-size:14px;white-space:pre-line}
.part{margin:12px 0;padding:12px 14px;background:#faf7ef;border:1px solid var(--line);border-radius:10px}
.part .ph{font-weight:600;font-size:13px;margin-bottom:6px}
.part .pt{font-size:14px;white-space:pre-line}
footer{border-top:1px solid var(--line);margin-top:30px;padding:22px 18px 40px;text-align:center;color:var(--muted);font-size:12px}
</style>
</head>
<body>
<header><div class="hd">
  <div class="logo">📚 真题题库 · {{topic}}<small>题目 + 年份标号 + 分值 · 不含参考答案 · 本页不提供任何下载</small></div>
  <a class="back" href="05-真题题库总库.html">← 返回总题库</a>
</div></header>
<div class="wrap">
  <div class="hero">
    <h1>{{section}} · {{topic}}</h1>
    <div class="pills">
      <span class="pill">共 {{count}} 题</span>
      <span class="pill g">{{with_year}} 题带年份标号</span>
      <span class="pill w">⚠ 仅供在线练习 · 禁止下载/转载</span>
    </div>
    <div class="note">💡 年份标号 = 题目数据情境年份；未出现年份的标「年份未标」。本页不含参考答案。</div>
  </div>
  <div class="filters">
    <input type="search" id="q" placeholder="🔍 搜索题干关键词">
    <select id="fType"><option value="">全部题型</option><option value="MCQ">选择题</option><option value="SAQ">简答/计算</option></select>
  </div>
  <div id="list"></div>
</div>
<footer>A-Level Economics Hub · 题库 demo（单文件 · 数据内嵌 · 无需服务器）<br>版权声明：题目版权归 Pearson Edexcel 所有，本页仅供学生学习使用，禁止下载、复制与传播。</footer>
<script>
const BANK = {{data}};
const $=s=>document.querySelector(s);
function esc(s){return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function qtype(q){const x=q.stem+' '+(q.parts||[]).map(p=>p.text).join(' ');return /[\\n\\s][A-D][\\s\\-–—]/.test(x)?'MCQ':'SAQ'}
function render(){
  const kw=$('#q').value.toLowerCase(), ft=$('#fType').value, box=$('#list');
  box.innerHTML='';let shown=0;
  BANK.questions.forEach(q=>{
    const hay=(q.stem+' '+(q.parts||[]).map(p=>p.text).join(' ')).toLowerCase();
    if(kw && !hay.includes(kw)) return;
    const t=qtype(q); if(ft && t!==ft) return;
    shown++;
    const yr=q.year_label?'<span class="chip yr">📅 '+esc(q.year_label)+'</span>':'<span class="chip">年份未标</span>';
    const parts=(q.parts&&q.parts.length?q.parts:[{letter:'',text:'',marks:null}]).map(p=>{
      const pt=p.text||q.stem;
      return '<div class="part"><div class="ph">'+(p.letter?'('+p.letter+') ':'')+'<span class="chip">'+(p.marks!=null?p.marks+' 分':'分值待核')+'</span></div><div class="pt">'+esc(pt)+'</div></div>';
    }).join('');
    box.insertAdjacentHTML('beforeend','<div class="qcard"><div class="qhead"><span class="qno">Q'+q.question_no+(q.paper_section&&q.paper_section!=='?'?' · Section '+q.paper_section:'')+'</span>'
      +'<span><span class="chip">'+t+'</span><span class="chip">'+(q.marks_total||'?')+' 分</span>'+yr+'</span></div>'
      +'<div class="stem">'+esc(q.stem)+'</div>'+parts+'</div>');
  });
  box.insertAdjacentHTML('beforeend','<div style="text-align:center;color:var(--muted);font-size:12px;padding:10px">— 显示 '+shown+' / '+BANK.count+' 题 —</div>');
}
$('#q').oninput=render;document.getElementById('fType').onchange=render;render();
</script>
</body>
</html>
"""

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--bank", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    d = json.load(open(a.bank, encoding="utf-8"))
    wy = sum(1 for q in d["questions"] if q.get("year_label"))
    page = (TPL.replace("{{topic}}", d.get("topic", "?"))
               .replace("{{section}}", d.get("section", "?"))
               .replace("{{count}}", str(d.get("count", 0)))
               .replace("{{with_year}}", str(wy))
               .replace("{{data}}", json.dumps(d, ensure_ascii=False)))
    with open(a.out, "w", encoding="utf-8") as f:
        f.write(page)
    print(f"[preview] → {a.out} ({len(page)//1024} KB, {d.get('count')} 题, {wy} 带年份)")

if __name__ == "__main__":
    main()
