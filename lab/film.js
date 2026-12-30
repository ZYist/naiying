// Renderer shares the browser controls and plots with the offline player.
seek(first)
const reel=document.createElement('article')
document.body.append(reel)
reel.innerHTML='<div id="reelhead"><i>奶影工坊</i><b></b><div class="rule"></div><small></small><span></span></div><div id="screen"></div><div id="reelfoot"><b></b><span></span><span></span></div><div id="meterline"></div>'
const screenBox=$('screen'),headerBox=$('reelhead'),footerBox=$('reelfoot')
let draws=[],chapter
function configure(kind,i=0,calibrate=0,tempo=40){
 chapter=kind
 if(stage.parentElement===screenBox)document.querySelector('.stage').append(stage)
 reel.dataset.kind=kind
 $('tune').value=calibrate;$('duration').value=tempo;table();select(i)
 $('guide').checked=kind==='detail';$('trail').checked=kind==='detail'
 const plate=kind==='plate'
 const message=(one,two,three,left,middle,right)=>{
   headerBox.children[1].textContent=one;headerBox.children[3].textContent=two;headerBox.children[4].textContent=three
   footerBox.children[0].textContent=left;footerBox.children[1].textContent=middle;footerBox.children[2].textContent=right
 }
 if(kind==='clean'){
   screenBox.replaceChildren(stage)
 }else if(kind==='detail'){
   message('奶影学剑 · 操签拆解','第'+['一','二','三'][i]+'式　/　'+labels[i][1],'二分之一速','甲签为朱红'+(i===2?'，乙签为青绿':''),[
    '剑与长签的夹角固定为 77°。改落点要先改整根签的行程。',
    '留意剑尖第二次下摆。改变操签节拍，触地时的摆角也会改变。',
    '两道签影在幕上交叉。实际操作需要前后分层，避免两签相撞。'
   ][i],'')
   screenBox.innerHTML='<div id="notes"><small>'+labels[i][1]+'　·　共'+(i===2?'九':'八')+'签</small><h2>'+labels[i][0]+'</h2>'+closeup(i)+'<p>'+labels[i][2]+'</p><div class="row"><small>净转角</small><b id="turntext"></b></div><div class="row"><small>落点偏差</small><b id="errtext"></b></div><div class="cueword" id="cueword"></div></div>'
   screenBox.prepend(stage)
 }else{
   message(plate?'奶影学剑 · 三种接法':calibrate?'校准后换急拍':'同一条尾签轨迹','目标落点　570　/　'+(tempo===40?'常速操签':'急拍操签'),plate?'柄背与剑尖轨迹':'二分之一速',plate?'装签示意':calibrate?'常速校准后':'共同起点',
   plate?'红线为甲签，青线为乙签，深褐线为剑尖走过的路径。':calibrate?'沿用常速练出的行程，急拍时观察活动签的落点变化。':'三组同姿松手。深褐线记录剑尖，虚线描出签头的走向。',plate?'F182–224':'')
   screenBox.innerHTML=eachMode(i=>'<section><div class="figtitle"><b>'+labels[i][0]+'</b><small>'+labels[i][1]+' · '+(i===2?'九':'八')+'签</small></div>'+(plate?closeup(i):'')+blank(i)+'<div class="values"><b class="net"></b><span class="err"></span></div><div class="footnote">'+(plate?['两束沿柄固定，整签摆角受限','松手后自由摆动，落点随节拍变','两眼定向，交叉时前后错开'][i]:['剑柄与甲签的夹角固定','尾环允许剑身自由回摆','甲、乙两签头始终相距 61 格'][i])+'</div></section>')
   draws=[...screenBox.children].map((s,j)=>chart(s.querySelector('.demo'),tests[j]))
 }
 renderAt(182)
}
function renderAt(frame){
 paint(frame)
 $('meterline').style.width=((frame-first)/(last-first)*100)+'%'
 if(chapter==='clean')return
 if(chapter!=='plate')footerBox.children[2].textContent='F'+frame+' / 261'
 if(chapter==='detail'){
  const p=at(trial,frame)
  $('turntext').textContent=frame<release?'—':rotation(p.turn)
  $('errtext').textContent=frame<trial.impact.f?'待触地':error(trial.impact.miss)+' 格'
  $('cueword').textContent=frame>=trial.impact.f?'剑尖触地　'+format(p.C[0]):caption(active,p,trial)
 }else{
  draws.forEach((draw,j)=>{
   const p=at(tests[j],frame),s=screenBox.children[j]
   draw(p)
   s.querySelector('.net').textContent=frame<release?'手签合控':rotation(p.turn)
   s.querySelector('.err').textContent=frame<tests[j].impact.f?'目标 570':'偏差 '+error(tests[j].impact.miss)+' 格'
  })
 }
}
