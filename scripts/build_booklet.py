#!/usr/bin/env python3
"""
复习手册网页构建器: 把 content/*.json 渲染为单文件双语复习站（延续参考站 Booklet 模式）
用法: python3 build_booklet.py --dir content --out 06-复习手册demo.html
特性: 单元/节导航 · 11 组件渲染 · EN/EN+中文 切换 · 进度 localStorage · 关联真题库链接
"""
import json, os, argparse

TPL = """<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>复习手册 · Edexcel IAL Economics（双语 · Unit 1–2）</title>
<style>
:root{--cream:#f6f1e5;--paper:#fdfbf5;--navy:#1c2e3f;--gold:#b4893c;--wine:#7d2333;--line:#e3dac8;--muted:#6b6355;--green:#2e7d4f}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Georgia,'Times New Roman','Songti SC',serif;background:linear-gradient(180deg,var(--cream),var(--paper) 240px);color:var(--navy);line-height:1.65}
header{position:sticky;top:0;z-index:50;background:rgba(253,251,245,.93);backdrop-filter:blur(6px);border-bottom:1px solid var(--line)}
.hd{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:10px 18px;max-width:1060px;margin:0 auto}
.logo{font-weight:700;font-size:18px}.logo small{display:block;font-weight:400;font-size:11px;color:var(--muted)}
.langbtn{background:#efe8d8;border:1px solid var(--line);border-radius:14px;font:inherit;font-size:12px;padding:4px 12px;cursor:pointer}
.wrap{max-width:1060px;margin:0 auto;padding:0 18px}
.layout{display:grid;grid-template-columns:300px 1fr;gap:22px;padding:22px 0}
@media(max-width:860px){.layout{grid-template-columns:1fr}}
.toc{position:sticky;top:70px;align-self:start;background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px;max-height:calc(100vh - 90px);overflow:auto}
.toc h3{font-size:14px;color:var(--gold);letter-spacing:1px;margin-bottom:8px}
.unit{font-weight:700;font-size:14px;margin:10px 0 4px}
.sec{display:block;font-size:13px;padding:4px 8px;border-radius:6px;cursor:pointer;color:var(--navy)}
.sec:hover{background:#f2ecdd}
.sec.on{background:var(--navy);color:#fff}
.sec .done{color:var(--green)}
.progress{font-size:12px;color:var(--muted);margin-top:10px;border-top:1px dashed var(--line);padding-top:8px}
.progress b{color:var(--green)}
.page{background:#fff;border:1px solid var(--line);border-radius:14px;padding:26px 28px}
.crumb{font-size:12px;color:var(--muted)}
.page h2{font-size:24px;margin:4px 0 2px}
.sub{color:var(--muted);font-size:13px;margin-bottom:14px}
.revbtn{background:var(--green);color:#fff;border:none;border-radius:7px;padding:5px 12px;font-size:12px;cursor:pointer}
.blk{margin:20px 0;padding-top:16px;border-top:1px solid var(--line)}
.blk h4{font-size:16px;margin-bottom:10px}
.blk h4 .tag{font-size:11px;color:var(--gold);font-weight:400;margin-left:6px}
.shortway{background:#fbf7ea;border-left:4px solid var(--gold);padding:12px 16px;border-radius:0 8px 8px 0}
.chk{background:#f6f3ea;border-radius:10px;padding:12px 16px;font-size:13px}
.chk li{margin:3px 0 3px 18px}
.zh{color:#4a4438}
.en-only .zh{display:none}
.concept{margin:14px 0}
.concept h5{font-size:15px;color:var(--wine);margin-bottom:4px}
.concept p{font-size:14px;margin:6px 0}
.hook{display:inline-block;background:var(--navy);color:#f6e9c8;border-radius:8px;padding:5px 13px;font-size:13px;margin-top:6px}
table{width:100%;border-collapse:collapse;font-size:13px;margin-top:8px}
th{background:var(--navy);color:#fff;padding:7px 10px;text-align:left;font-weight:500}
td{border:1px solid var(--line);padding:7px 10px;vertical-align:top}
tr:nth-child(even) td{background:#faf7ef}
.exam{border:1px solid var(--line);border-radius:10px;margin:10px 0;overflow:hidden}
.exam .eh{background:#f6f1e5;padding:8px 14px;font-size:13px;font-weight:600}
.exam .eb{padding:12px 14px;font-size:14px}
.exam .ans{display:none;background:#f3f8f0;border-top:1px solid #cfe0d2;padding:10px 14px;font-size:13px}
button.reveal{background:var(--green);color:#fff;border:none;border-radius:6px;padding:5px 12px;font-size:12px;cursor:pointer;margin-top:8px}
.qf{border:1px dashed var(--line);border-radius:8px;padding:10px 14px;margin:8px 0;cursor:pointer;background:#fffdf6}
.qf .qa{display:none;color:var(--green);margin-top:4px}
.links{font-size:13px}.links li{margin:4px 0}
footer{border-top:1px solid var(--line);margin-top:26px;padding:20px 18px 40px;text-align:center;color:var(--muted);font-size:12px}
</style>
</head>
<body>
<header><div class="hd">
  <div class="logo">📖 复习手册 Booklet · IAL Economics<small>按考纲 4 单元 23 节 · 中英双语 · 进度保存在本机</small></div>
  <div><a href="index.html" style="font-size:13px;color:var(--navy);margin-right:10px">🏠 首页</a>
  <a href="05-真题题库总库.html" style="font-size:13px;color:var(--wine)">🎯 真题题库 →</a>
  <button class="langbtn" id="langbtn">EN+中文</button></div>
</div></header>
<div class="wrap"><div class="layout">
  <div class="toc"><h3>CONTENTS 目录</h3><input id="secSearch" placeholder="🔍 搜索章节/知识点" style="width:100%;font:inherit;font-size:12px;padding:5px 9px;border:1px solid var(--line);border-radius:7px;margin-bottom:6px"><div id="tocList"></div>
    <div class="progress">Revision progress 复习进度<br><b id="progN">0</b> / {{n_sections}} 节<br><button class="revbtn" id="resetProg" style="margin-top:6px">Reset 重置</button></div>
  </div>
  <div id="pages"></div>
</div></div>
<footer>A-Level Economics Hub · 复习手册 demo（内容来自 content/*.json · 单文件 · 无需服务器）<br>版权声明：内容为教材/讲义改写稿（draft），仅供学生学习；上线前须教师审校。</footer>
<script>
const BOOK = {{data}};          // {units:[{no,code,en,zh,secs:[section content]}]}
const SECTIONS = [];
BOOK.units.forEach(u=>u.secs.forEach(s=>SECTIONS.push(s)));
const $=s=>document.querySelector(s);
function esc(s){return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
let prog=JSON.parse(localStorage.getItem('ialBookProg')||'[]');
let zh=true;
function el(html){const d=document.createElement('div');d.innerHTML=html;return d.firstElementChild}
function buildTOC(){
  const box=$('#tocList');box.innerHTML='';
  BOOK.units.forEach((u,i)=>{
    box.appendChild(el('<div class="unit">'+u.no+' · '+esc(u.en)+' <span class="zh">'+esc(u.zh)+'</span><span style="font-size:11px;color:var(--gold)"> '+u.code+'</span></div>'));
    u.secs.forEach(s=>{
      const done=prog.includes(s.id);
      const a=el('<a class="sec" data-id="'+s.id+'">'+s.section_no+' '+esc(s.title.en)+' <span class="zh">'+esc(s.title.zh)+'</span>'+(done?' <span class="done">✓</span>':'')+'</a>');
      a.onclick=()=>select(s.id);
      box.appendChild(a);
    });
  });
  updateProg();
}
function select(id){
  document.querySelectorAll('.sec').forEach(a=>a.classList.toggle('on',a.dataset.id===id));
  document.querySelectorAll('.page').forEach(p=>p.style.display='none');
  const p=document.getElementById('page-'+id);if(p)p.style.display='block';
  window.scrollTo({top:0});
}
function buildPage(s){
  const check=s.spec_checklist.map(c=>'<li>'+esc(c.ref)+' '+esc(c.en)+' <span class="zh">'+esc(c.zh)+'</span></li>').join('');
  const concepts=s.concepts.map(c=>'<div class="concept"><h5>'+esc(c.title.en)+' <span class="zh">'+esc(c.title.zh)+'</span> <span class="tag">'+esc(c.ref)+'</span></h5><p><b>EN:</b> '+esc(c.body_en)+'</p><p class="zh"><b>中文要点：</b>'+esc(c.body_zh)+'</p>'+(c.hook?'<span class="hook">🧠 '+esc(c.hook)+'</span>':'')+'</div>').join('');
  const tables=s.key_tables.map(t=>'<h5 style="margin:10px 0 4px;font-size:14px">📊 '+esc(t.title.en)+' <span class="zh">'+esc(t.title.zh)+'</span></h5><table><tr>'+t.headers.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr>'+t.rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</table>').join('');
  const terms=s.key_terms.map(t=>'<tr><td>'+esc(t.en)+'</td><td>'+esc(t.def_en)+' <span class="zh">'+esc(t.def_zh)+'</span></td></tr>').join('');
  const exams=s.exam_corner.map((e,i)=>'<div class="exam"><div class="eh">🎯 '+esc(e.tier)+'</div><div class="eb"><b>EN:</b> '+esc(e.question.en)+'<div class="zh"><b>中文：</b>'+esc(e.question.zh)+'</div><button class="reveal" onclick="tg(this)">展开满分答案</button><div class="ans"><b>EN:</b> '+esc(e.answer.en)+'<div class="zh"><b>中文：</b>'+esc(e.answer.zh)+'</div></div></div></div>').join('');
  const qf=s.quick_fire.map(q=>'<div class="qf" onclick="tg(this)">'+esc(q.q_en)+' <span class="zh">'+esc(q.q_zh)+'</span><div class="qa">'+esc(q.a_en)+' <span class="zh">'+esc(q.a_zh)+'</span></div></div>').join('');
  const cons=s.connections.map(c=>'<li>'+esc(c.en)+' <span class="zh">'+esc(c.zh)+'</span></li>').join('');
  const rel=(s.related_questions||[]).map(r=>'<a href="05-真题题库总库.html" style="font-size:12px">'+esc(r)+'</a>').join(' · ');
  return '<div class="page" id="page-'+s.id+'" style="display:none"><div class="crumb">'+esc(s.unit)+' · '+esc(s.paper_code)+' &gt; '+esc(s.section_no)+'</div>'
    +'<h2>'+esc(s.title.en)+' <span class="zh">'+esc(s.title.zh)+'</span></h2>'
    +'<div class="sub">'+esc(s.id)+' · '+s.spec_checklist.length+' 个考点 · '
    +'<button class="revbtn" onclick="mark(\\''+s.id+'\\',this)">'+(prog.includes(s.id)?'已复习 ✓ Revised':'标记已复习 Mark as revised')+'</button></div>'
    +'<div class="blk"><h4>⚡ 最短理解路径 <span class="tag">Shortest way</span></h4><div class="shortway"><b>EN:</b> '+esc(s.shortest_way.en)+'<div class="zh"><b>中文：</b>'+esc(s.shortest_way.zh)+'</div></div></div>'
    +'<div class="blk"><h4>✅ 考纲清单 <span class="tag">Specification checklist · 一点不漏</span></h4><div class="chk"><ul>'+check+'</ul></div></div>'
    +'<div class="blk"><h4>📖 概念精讲 <span class="tag">Concepts</span></h4>'+concepts+'</div>'
    +'<div class="blk"><h4>📊 关键表格 <span class="tag">Key tables</span></h4>'+tables+'</div>'
    +(s.diagram?'<div class="blk"><h4>📈 图表 <span class="tag">Diagram</span></h4><div class="chk">'+esc((s.diagram.caption||{}).en||'')+' <span class="zh">'+esc((s.diagram.caption||{}).zh||'')+'</span><br><span style="font-size:12px;color:var(--muted)">（正式版为互动 SVG：状态 '+esc((s.diagram.states||[]).join(' / '))+'）</span></div></div>':'')
    +'<div class="blk"><h4>🔗 知识联系 <span class="tag">Connections</span></h4><ul class="links">'+cons+'</ul></div>'
    +'<div class="blk"><h4>🔤 核心术语 <span class="tag">Key terms EN ↔ 中文</span></h4><table><tr><th>术语 Term</th><th>定义 Definition</th></tr>'+terms+'</table></div>'
    +'<div class="blk"><h4>🎯 Exam corner 考题链接 <span class="tag">先做再看答案</span></h4>'+exams+'</div>'
    +'<div class="blk"><h4>⚡ 快问快答 <span class="tag">Quick-fire recall</span></h4>'+qf+'</div>'
    +'<div class="blk"><h4>📚 本节真题 <span class="tag">Related questions</span></h4><div style="font-size:13px">'+rel+'</div></div>'
    +'</div>';
}
function tg(el){const a=el.querySelector&&el.querySelector('.qa,.ans')||el.nextElementSibling;const node=el.classList&&el.classList.contains('qf')?el.querySelector('.qa'):(el.nextElementSibling);const tgt=node||a;tgt.style.display=tgt.style.display==='block'?'none':'block';if(el.tagName==='BUTTON')el.textContent=tgt.style.display==='block'?'收起答案':'展开满分答案'}
function mark(id,btn){const i=prog.indexOf(id);if(i<0){prog.push(id);btn.textContent='已复习 ✓ Revised'}else{prog.splice(i,1);btn.textContent='标记已复习 Mark as revised'}localStorage.setItem('ialBookProg',JSON.stringify(prog));buildTOC()}
function updateProg(){$('#progN').textContent=prog.length}
$('#resetProg').onclick=()=>{prog=[];localStorage.setItem('ialBookProg','[]');buildTOC()};
$('#secSearch').oninput=e=>{const kw=e.target.value.toLowerCase();
  document.querySelectorAll('.sec').forEach(a=>{a.style.display=(a.textContent||'').toLowerCase().includes(kw)?'':'none'});
  document.querySelectorAll('.unit').forEach(u=>{const vis=Array.from(u.nextElementSibling ? [u.nextElementSibling] : []).length;});
  document.querySelectorAll('.unit').forEach(u=>{let any=false;let s=u.nextElementSibling;
    while(s&&!s.classList.contains('unit')){if(s.classList&&s.classList.contains('sec')&&s.style.display!=='none')any=true;s=s.nextElementSibling}
    u.style.display=kw&&!any?'none':'';
  });};
$('#langbtn').onclick=()=>{zh=!zh;document.body.classList.toggle('en-only',!zh);$('#langbtn').textContent=zh?'EN+中文':'EN only'};
const pages=$('#pages');
BOOK.units.forEach(u=>u.secs.forEach(s=>{pages.appendChild(el(buildPage(s)))}));
buildTOC();
const h=location.hash.replace('#','');
if(h && SECTIONS.some(s=>s.id===h)){select(h)}else{select(SECTIONS[0].id)}
</script>
</body>
</html>
"""

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", default="content")
    ap.add_argument("--out", default="06-复习手册demo.html")
    a = ap.parse_args()
    units = []
    order = []
    for f in sorted(os.listdir(a.dir)):
        if not f.endswith(".json"): continue
        d = json.load(open(os.path.join(a.dir, f), encoding="utf-8"))
        uname = d["unit"]
        u = next((x for x in units if x["no"] == uname), None)
        if u is None:
            u = {"no": uname, "code": d["paper_code"], "en": uname, "zh": uname, "secs": []}
            units.append(u)
        u["secs"].append(d)
    for u in units:
        u["secs"].sort(key=lambda s: s["section_no"])
        u["en"] = u["secs"][0]["unit_en"] if "unit_en" in u["secs"][0] else u["no"]
        u["zh"] = u["secs"][0].get("unit_zh", u["no"])
    units.sort(key=lambda u: u["no"])
    n = sum(len(u["secs"]) for u in units)
    page = TPL.replace("{{data}}", json.dumps({"units": units}, ensure_ascii=False)).replace("{{n_sections}}", str(n))
    with open(a.out, "w", encoding="utf-8") as f:
        f.write(page)
    print(f"[booklet] {len(units)} 单元 / {n} 节 → {a.out} ({len(page)//1024} KB)")

if __name__ == "__main__":
    main()
