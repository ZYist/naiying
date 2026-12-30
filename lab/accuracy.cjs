const {chromium}=require('playwright')
const dir='renders/rig-lab/'
const {reports}=require('../'+dir+'checks.json')
const find=(mode,tune,duration,bias=0)=>reports.find(r=>r.aim===570&&r.mode===mode&&r.tune===tune&&r.duration===duration&&r.bias===bias)
const delta=v=>Math.abs(v)<.05?'0':(v>0?'+':'')+v.toFixed(1)
const models=['fixed','free','pair'],names=['固定签','活动签','双签']
const miss=find('pair',true,40,3).miss
const style=`
*{box-sizing:border-box}body{margin:0;background:#faf0d8;color:#43261b;font:25px/1.55 'Noto Sans CJK SC';padding:42px 70px 33px;border-top:10px solid #8e2e1c}
header,h1,h2,.name,footer{font-family:'Noto Serif CJK SC';font-weight:650}header,footer,.top{display:flex;justify-content:space-between;align-items:center}
header{color:#973222;letter-spacing:4px;font-size:24px}header i{flex:1;margin:0 27px;height:1px;background:#b08458}
h1{font-size:52px;margin:14px 0 6px}h2{margin:0 0 4px;font-size:31px}p{margin:0;color:#70523c}
section{display:grid;grid-template-columns:1fr 1fr;gap:30px;margin:30px 0}
.panel{background:#fff8e8;border:1px solid #d5b892;border-radius:6px;padding:26px 30px}
.row{display:grid;grid-template-columns:122px 1fr;align-items:center;gap:8px;padding:12px 0;border-top:1px solid #d8c7ad;min-height:97px}
.name{font-size:27px}.scale{display:flex;justify-content:space-between;margin:22px 5px 2px 128px;color:#816143;font-size:19px}
.track{height:54px;position:relative;background:linear-gradient(90deg,transparent 49.8%,#946543 49.8%,#946543 50.2%,transparent 50.2%),linear-gradient(transparent 49%,#d6bb94 49%,#d6bb94 51%,transparent 51%)}
.dot{width:15px;height:15px;position:absolute;top:50%;margin-left:-7px;margin-top:-7px;transform:rotate(45deg);background:#99301e}
.num{background:#fff8e8;line-height:1.2;position:absolute;top:-10px;white-space:nowrap;transform:translateX(-50%);font-size:21px;color:#a03820;font-weight:700}
.cold{background:#176555}.coldnum{color:#176555}.panel p{font-size:22px}
th,td{font-size:24px;text-align:right;line-height:1.2;height:97px;border-top:1px solid #d8c7ad}
th{height:54px;font:400 21px 'Noto Sans CJK SC';color:#816143;border:0;vertical-align:bottom}
table{border-collapse:collapse;width:100%}td:first-child,th:first-child{text-align:left}
td:not(:first-child){font-variant-numeric:tabular-nums;color:#176555;font-weight:700}td.bad{color:#9a3522}
.lower{display:grid;grid-template-columns:1.55fr 1fr;align-items:center;gap:24px;background:#432218;padding:30px 36px;color:#ffe0a6;border-radius:6px}
.lower p{color:#f8d3a7;font-size:23px;line-height:1.8}.lower b{color:#ffbd62}.lower h2{margin-bottom:10px}
footer{margin-top:25px;font-size:21px;color:#785039;letter-spacing:.4px}
`
const plot=models.map((m,i)=>{
 const v=find(m,false,40).miss,x=(v+100)/2
 return '<div class="row"><span class="name">'+names[i]+'</span><div class="track"><div class="num '+(v?'':'coldnum')+'" style="left:'+x+'%">'+delta(v)+'</div><i class="dot '+(v?'':'cold')+'" style="left:'+x+'%"></i></div></div>'
}).join('')
const table=models.map((m,i)=>'<tr><td class="name">'+names[i]+'</td>'+[34,40,46].map(d=>{const x=find(m,true,d).miss;return '<td class="'+(Math.abs(x)>.05?'bad':'hit')+'">'+delta(x)+'</td>'}).join('')+'</tr>').join('')
const html=`<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><style>${style}</style>
<header>奶影工坊　/　奶影学剑<i></i>三式试签　·　落点复核</header>
<h1>剑尖偏了多少？</h1>
<p>目标横坐标 570。记录剑尖首次触地的偏差，向左为负，向右为正。单位为影窗坐标格。</p>
<section>
<div class="panel"><h2>一　共用尾签轨迹</h2><p>同一松手姿势，三组都按常速操签。</p>
<div class="scale"><span>−100</span><span>目标</span><span>+100</span></div>${plot}</div>
<div class="panel"><h2>二　校准后换节拍</h2><p>常速反复试跑调准。急拍、缓拍沿用同一修正量。</p>
<table><tr><th>接法</th><th>急 · 34 帧</th><th>常 · 40 帧</th><th>缓 · 46 帧</th></tr>${table}</table></div>
</section>
<div class="lower"><div><h2>三　双签下落时，让乙签向右偏 3 格</h2>
<p>甲签仍走原路。乙签在护手处带偏剑身，剑尖向右偏了 <b>${delta(miss)} 格</b>。剑尾到剑尖长 218 格，两签头相距 61 格，接近竖直时，小偏移会放大约 3.57 倍。</p></div>
<svg viewBox="0 0 520 159"><g fill="none" stroke-width="3"><path d="M35 91H458" stroke="#f8dba4" stroke-dasharray="6 6"/><path d="M35 91L458 30" stroke="#ffb358"/><path d="M153 74V91M458 30V91" stroke="#6fd2c6"/><circle cx="35" cy="91" r="8" fill="#ad3323" stroke="#ffde94"/><circle cx="153" cy="74" r="7" fill="#107572" stroke="#a3edcb"/><circle cx="458" cy="30" r="5" fill="#f7b354" stroke="#fcce75"/></g>
<g font-size="20" fill="#ffda97"><text x="5" y="125">尾环</text><text x="106" y="56">护手 3 格</text><text x="304" y="24">剑尖 10.7 格</text><text x="235" y="146" font-size="17">偏角已放大，图中以横剑示意</text></g></svg></div>
<footer><span>二维机构试验　·　30 帧 / 秒　·　急、常、缓为标称行程帧数</span><span>0 表示误差四舍五入至 0.1 格后为零</span></footer></html>`
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||(require('fs').existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
try{const p=await b.newPage({offline:true,viewport:{width:1600,height:800}});await p.setContent(html);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:dir+'accuracy.png',fullPage:true})}finally{await b.close()}})()
