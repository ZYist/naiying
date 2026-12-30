const $=id=>document.getElementById(id), R=swordTrials(source)
const {first,last,release,deg}=R
const modes=['fixed','free','pair']
const labels=[
 ['固定签','一签双束','两处束线沿柄固定。长签摆多少，剑就跟着转多少。','摆整根签，把剑带下来。剑与签的夹角锁在 77°。'],
 ['活动签','尾环活铰','只牵柄尾。手掌放开后，剑身受重力、签头加速度和铰点阻尼影响。','签头提起，剑尖先下摆再回摆。快慢拍会改变触地位置。'],
 ['双签','尾环与护手','甲签牵柄尾，乙签牵护手。两签头间距锁定，交叉时分前后两层。','乙签相对甲签绕行，两眼连线决定剑身朝向。']
]
const red='#b4311e',blue='#086c69',ink='#492515'
const toDeg=n=>n/deg
const format=v=>Math.abs(v)<.05?'0':(+v.toFixed(1)).toString()
const error=v=>Math.abs(v)<.05?'0':(v>0?'+':'')+format(v)
const rotation=t=>(Math.abs(t)<.05?'':t<0?'逆转 ':'顺转 ')+format(Math.abs(t))+'°'
const group=(g,html)=>g.insertAdjacentHTML('beforeend',html)
const move=(e,p,a=0)=>e.setAttribute('transform','translate('+p.join(' ')+') rotate('+toDeg(a)+')')
const show=(e,on)=>e.style.display=on?'':'none'
const mark=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="#fff0bc" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="${r*.34}" fill="#ffe69b"/>`
const line=(color,width)=>`<path d="M0 0H860" fill="none" stroke-linecap="round" stroke="${color}" stroke-width="${width}"/>`
const shaft=(id,color)=>`<g class="${id}">${line(ink,6)}${line(color,3.7)}<path d="M2 0H20" stroke="${ink}" stroke-width="7"/><path d="M6 -3V3M10 -3V3M15 -3V3" stroke="#e6a75b" stroke-width="1.7"/></g>`
const bind=`<g class="wire"><path d="M0 0H61" stroke="#3a190a" stroke-width="3.6"/><path d="M0 -.7H61" stroke="#ed9950" stroke-width="1.1"/><path d="M-2 -5L1 5M1 -5L4 5M58 -5L61 5M61 -5L64 5" stroke="#ffe49a" stroke-width="1.7"/></g>`
function closeup(i){
 const pair=i===2,lock=i===0
 const note=lock?'柄背双束':pair?'乙 · 护手':'护手无签'
 return `<svg class="mount" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 180" role="img" aria-label="${labels[i][1]}的柄背连接示意">
 <rect width="400" height="180" fill="#f6dfb3"/><path d="M12 22H110M290 22H388" stroke="#c28951"/>
 <text text-anchor="middle" y="27" x="200" font-size="15" fill="#7a4a29" letter-spacing="3">柄背示意</text>
 <g transform="translate(113 92) scale(2.3)">
 <g transform="rotate(${lock?77:103})">${shaft('wireA',red)}</g>
 ${pair?'<g transform="translate(61 0) rotate(72)">'+shaft('wireB',blue)+'</g>':''}
 <use href="#steel" x="34"/>${lock?bind:''}
 ${!lock?mark(0,0,5.3,red):''}${pair?mark(61,0,5.3,blue):''}
 </g>
 <g stroke="#62351b" stroke-width="1.4" fill="none"><path d="M113 74V53H92M254 73V52H283"/></g>
 <g fill="#542715" font-size="17" font-weight="600"><text x="12" y="59">${lock?'折弯处':'甲 · 尾环'}</text><text x="291" y="59">${note}</text></g>
 </svg>`
}
const path=(frames,k)=>frames.length?'M'+frames.map(p=>p[k].map(v=>+v.toFixed(2)).join(' ')).join('L'):''
const reticle=`<g class="goal" stroke="#7f2815" stroke-width="2.4" fill="#ffd577"><path d="M-18 0H18M-8 13L0 2L8 13Z"/><circle r="6" fill="none"/></g>`
function blank(i){
 return `<svg class="demo" viewBox="202 10 720 598" aria-label="${labels[i][0]}操签示意">
 <path d="M202 556H922" stroke="#976335" stroke-width="2"/><path d="${Array.from({length:35},(_,j)=>'M'+(230+j*20)+' 556v'+(j%5?6:12)).join('')}" stroke="#ab7741" stroke-width="1.8"/>
 <path class="tailtrack" fill="none" stroke="${red}" stroke-width="2.6" stroke-dasharray="6 6" opacity=".65"/>
 <path class="secondarytrack" stroke="${blue}" stroke-width="2.6" stroke-dasharray="6 6" fill="none"/>
 <path class="tiptrack" stroke="#79562c" stroke-width="2.4" fill="none" stroke-dasharray="4 7"/>
 <path class="trace" fill="none" stroke="#875228" stroke-width="3.5"/>
 ${shaft('primary',red)}${shaft('secondary',blue)}
 <g class="blade"><use href="#steel" x="34"/>${bind}${mark(0,0,8,red)}<g class="guard">${mark(R.span,0,8,blue)}</g><circle cx="${R.length}" r="5" fill="#fff0bc" stroke="#693f20" stroke-width="2.5"/></g>
 ${reticle}<g class="point" fill="${red}"><path d="M-9 -18L0 -4L9 -18Z"/><circle r="5"/></g>
 <g class="plate"><rect x="202" y="578" width="720" height="32" fill="#52291b"/><path d="M202 580H922" stroke="#ffb966" stroke-width="2"/></g>
 </svg>`
}
function chart(svg,trial){
 const find=key=>svg.querySelector('.'+key),pair=trial.mode==='pair'
 const flight=trial.frames.slice(release-first,trial.impact.f-first+1)
 find('tailtrack').setAttribute('d',path(flight,'A'))
 find('secondarytrack').setAttribute('d',pair?path(flight,'B'):'')
 find('tiptrack').setAttribute('d',path(flight,'C'))
 show(find('wire'),trial.mode==='fixed')
 show(find('guard'),pair);show(find('secondary'),pair)
 move(find('goal'),[trial.aim,R.floor]);move(find('point'),trial.impact.C)
 return p=>{
   move(find('primary'),p.A,p.shaft);move(find('secondary'),p.B,p.second);move(find('blade'),p.A,p.a)
   show(find('point'),p.f>=trial.impact.f)
   find('trace').setAttribute('d',path(flight.slice(0,Math.max(0,p.f-release+1)),'C'))
 }
}
const stage=$('theatre'),jian=$('duel-jian'),rig=$('duel-shafts'),gear=$('duel-equipment')
stage.pauseAnimations()
group(rig,shaft('primary','#b47744')+shaft('secondary','#b47744'))
// Place the mounting wire on the rear and the fingers in front at the grip.
const defs=jian.ownerSVGElement.querySelector('defs')
group(defs,'<g id="lab-fittings">'+bind+'</g>')
jian.insertAdjacentHTML('afterbegin','<use class="fasten" href="#lab-fittings" x="-34"/>')
group(jian,'<g class="eyeB">'+mark(27,0,4.8,'#e6a444')+'</g>')
group(gear,`<g id="tracks" fill="none"><path id="fadePath" stroke="#6c3719" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="2 8" opacity=".75"/><path id="traveled" stroke="#953822" stroke-width="2.8"/></g>
<g id="guides">
 <g id="one">${line('#492817',7)}${line('#e54b28',4)}${mark(0,0,8,red)}</g>
 <g id="two">${line('#332019',7)}${line('#19b9a8',4)}${mark(0,0,8,blue)}</g>
 ${bind}
 <g id="tip"><circle r="4.5" fill="#fff9c6" stroke="#642a1a" stroke-width="2"/></g>
</g>${reticle}<g id="ding" stroke="#8d2a11" stroke-width="2.1" stroke-linecap="round"><path d="M-9 -3l-13 -5M-5 -9l-6 -11M9 -3l13 -5M5 -9l6 -11" stroke="#ffe18e" stroke-width="5"/><path d="M-9 -3l-13 -5M-5 -9l-6 -11M9 -3l13 -5M5 -9l6 -11"/></g>`)
const mainShaft=rig.querySelector('.primary'), guardShaft=rig.querySelector('.secondary')
const eachMode=fn=>modes.map((m,i)=>fn(i,m)).join('')
$('modes').innerHTML=eachMode(i=>`<button data-mode="${i}">${labels[i][0]}</button>`)
$('tiles').innerHTML=eachMode(i=>`<button data-mode="${i}" class="tile" aria-label="查看${labels[i][0]}">
 <div class="tilehead"><h3>${labels[i][0]}</h3><small>${labels[i][1]}　·　${i===2?'九':'八'}签</small></div>
 ${blank(i)}<div class="tilebar"><span id="rot${i}"></span><b id="err${i}"></b></div></button>`)
let active=0,f=first,running=false,baseTime=0,baseFrame=0,tests,charts,trial
function table(){
 const aim=+$('aim').value,d=+$('duration').value,adjust=+$('tune').value
 tests=modes.map(m=>R.run(m,d,aim,adjust?R.train(m,aim):0,+$('bias').value))
 charts=tests.map((t,i)=>chart(document.querySelectorAll('#tiles .demo')[i],t))
 $('findings').innerHTML=`<div><h3>换个节拍，还能落准吗？</h3><p>表中是剑尖首次触地的横向偏差，单位为格。左偏记负，右偏记正。<br>${+$('bias').value?'乙签下落偏移只影响双签。组合测试使用当前校准设置。':adjust?'沿用常速试跑的尾签修正量，急拍和缓拍不再重调。':'先按同一条尾环轨迹试演，再试试「按常速校准」。'}</p></div>
 <table><thead><tr><th>机构</th><th>急拍</th><th>常速</th><th>缓拍</th></tr></thead><tbody>${eachMode((i,m)=>'<tr><td>'+labels[i][0]+'</td>'+[34,40,46].map(n=>{
   const v=R.run(m,n,aim,tests[i].trim,+$('bias').value).impact.miss
   return '<td class="'+(Math.abs(v)<.05?'hit':'')+'">'+error(v)+'</td>'
 }).join('')+'</tr>')}</tbody></table>`
 select(active)
}
function select(i){
 active=i;trial=tests[i]
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',i===+b.dataset.mode))
 $('info').innerHTML=`<div class="title"><h2>${labels[i][0]}</h2><span>${labels[i][1]}　/　在场 ${i===2?9:8} 签</span></div>
 ${closeup(i)}<p class="explain">${labels[i][2]}</p><div class="readings"><div><small>松手后净转角</small><b id="turn"></b></div><div><small>剑尖落点误差</small><b id="miss"></b></div></div><p id="action" class="status"></p>`
 $('cue').innerHTML=[[166,'架棍'],[181,'挑剑'],[182,'松手'],[182+Math.round(.45*trial.duration),'空中'],[trial.impact.f,'触地']].map(([n,s])=>'<button data-key="'+n+'">'+s+'<span>F'+n+'</span></button>').join('')
 $('cue').querySelectorAll('button').forEach(b=>b.onclick=()=>seek(+b.dataset.key))
 show(guardShaft,i===2);show($('two'),i===2);show(jian.querySelector('.eyeB'),i===2)
 show(jian.querySelector('.fasten'),i===0);show($('guides').querySelector('.wire'),i===0)
 jian.dataset.joint=modes[i]
 $('fadePath').setAttribute('d',path(trial.frames.slice(release-first,trial.impact.f-first+1),'C'))
 move(gear.querySelector('.goal'),[trial.aim,R.floor])
 paint(f)
}
function at(t,frame){return t.frames[frame-first]}
function caption(i,p,t){
 if(p.f<=172)return '架住'
 if(p.f<release)return '挑剑'
 if(p.f<release+4)return '松手'
 if(p.f>=t.impact.f)return '落点 '+format(p.C[0])+'　偏差 '+error(t.impact.miss)
 if(p.f>=t.impact.f-9)return '下落'
 return ['摆签','回摆','翻剑'][i]
}
const backSteps=['left','right'].map(s=>[...stage.querySelectorAll('.move-'+s)])
function paint(frame){
 f=frame
 const p=at(trial,f), touch=f>=trial.impact.f
 const hop=Math.min(1,Math.max(0,(frame-release)/15))
 const spread=hop*hop*(3-2*hop)
 backSteps.forEach((members,i)=>members.forEach(g=>move(g,[(i?146:-94)*spread,-(i?42:31)*Math.sin(hop*Math.PI)**2])))
 stage.setCurrentTime((f+.04)/30)
 move(jian,[p.A[0]+R.gripOffset*Math.cos(p.a),p.A[1]+R.gripOffset*Math.sin(p.a)],p.a)
 move(mainShaft,p.A,p.shaft);move(guardShaft,p.B,p.second)
 move($('one'),p.A,p.shaft);move($('two'),p.B,p.second);move($('tip'),p.C,p.a)
 move($('guides').querySelector('.wire'),p.A,p.a)
 show($('guides'),$('guide').checked);show($('tracks'),$('trail').checked)
 $('traveled').setAttribute('d',path(trial.frames.slice(release-first,Math.max(release-first,f-first+1)),'C'))
 show($('ding'),touch&&f<trial.impact.f+4);move($('ding'),p.C)
 $('caption').textContent=labels[active][0]+' · '+caption(active,p,trial)
 $('turn').textContent=f<release?'未松手':rotation(p.turn)
 $('miss').textContent=touch?error(trial.impact.miss)+' 格':'待触地'
 $('action').textContent=f<release?'腕签与剑签同动。手指压在缠柄前，剑签已在柄背就位。':touch?'首次触地画面 F'+trial.impact.f+'，剑尖横坐标 '+format(p.C[0])+'，目标 '+trial.aim+'。尾签横向修正 '+error(trial.trim)+' 格。':labels[active][3]
 $('clock').textContent='F'+f;$('scrubber').value=f
 const keys=[...$('cue').children],lastKey=keys.findLastIndex(b=>+b.dataset.key<=f)
 keys.forEach((b,i)=>b.classList.toggle('current',i===lastKey))
 tests.forEach((t,i)=>{
   const q=at(t,f)
   charts[i](q)
   $('rot'+i).textContent=f<release?'手签合控':rotation(q.turn)
   $('err'+i).textContent=f<t.impact.f?'目标 '+trial.aim:'偏差 '+error(t.impact.miss)+' 格'
 })
}
function seek(n,play=false){
 running=play; baseTime=performance.now();baseFrame=Math.max(first,Math.min(last,n))
 $('play').textContent=play?'暂停':'播放'
 paint(baseFrame)
}
function tick(now){
 if(running){
  const n=baseFrame+Math.floor(Math.max(0,now-baseTime)*.03*+$('speed').value)
  if(n>last) $('loop').checked?seek(first,true):seek(last)
  else if(n!==f)paint(n)
 }
 requestAnimationFrame(tick)
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>select(+b.dataset.mode))
$('scrubber').oninput=()=>seek(+$('scrubber').value)
$('play').onclick=()=>seek(!running&&f===last?first:f,!running)
$('back').onclick=()=>seek(f-1);$('next').onclick=()=>seek(f+1)
$('speed').onchange=()=>seek(f,running)
for(const id of ['guide','trail'])$(id).onchange=()=>paint(f)
for(const id of ['aim','duration','tune','bias'])$(id).onchange=table
$('reset').onclick=()=>{
 for(const [k,v] of [['aim',570],['duration',40],['speed',1],['tune',0],['bias',0]])$(k).value=v
 for(const k of ['guide','trail','loop'])$(k).checked=true
 active=0;table();seek(first)
}
document.addEventListener('keydown',e=>{
 if(/SELECT|BUTTON|INPUT/.test(e.target.tagName))return
 if(e.key==='ArrowLeft')seek(f-1)
 else if(e.key==='ArrowRight')seek(f+1)
 else if(e.key===' '){e.preventDefault();$('play').click()}
})
table()
seek(first,!matchMedia('(prefers-reduced-motion:reduce)').matches)
requestAnimationFrame(tick)
