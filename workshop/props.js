const propLibrary=library.handProps.map(parseGripAsset)
const propCaptions={
 fold:['风从哪来？','开！','好凉快……','再来一阵。','收。'],
 serve:['茶香。','慢些，烫。','先闻一闻。','嗯……','轻轻放。'],
 thrust:['请看枪！','沉肩。','着！','挑！','收枪。'],
 pass:['接好了！','来！','哎呀——','接住啦！','承让。']
}
function teaTable(kit,parent){
 const {group,element}=kit
 const g=group(parent,{transform:'translate(594 351)',id:'table',stroke:'#411c12','stroke-width':2.8,fill:'#933021','stroke-linejoin':'round'})
 for(const x of [-43,122]){
  const leg=group(g,{transform:'translate('+x+' 0)'})
  element(leg,'path',{d:'M-12 10H12L6 187L15 197V205H-15V197L-7 187Z'})
  element(leg,'path',{d:'M-3 37L0 183M-10 198H10',stroke:'#e7a34d'})
 }
 element(g,'path',{d:'M-60 8H141V50Q129 69 103 37H-22Q-43 68 -60 50Z'})
 element(g,'path',{d:'M-49 43L-33 27H112L130 43M-34 19H113',fill:'none',stroke:'#ffb949'})
 element(g,'rect',{x:-68,width:217,height:12,rx:3,fill:'#773019'})
 element(g,'path',{d:'M-66 3H147',stroke:'#f5bc62'})
 for(const x of [-9,16,41,66,91])element(g,'path',{d:'M0 -7L10 0 0 7 -10 0Z',transform:'translate('+x+' 26)',fill:'#245b50',stroke:'#eeac50','stroke-width':2})
}
function composeProp(p,lead='naiying'){
 const {seq,cast}=rehearseProp(p,lead)
 const kit=filmKit(propFrames/fps),{root,W,sx,element,group,animate,movePart,prefixIds}=kit
 const steps=propBeats[p.action]
 for(const [attr,value] of Object.entries({width:W,height:660,viewBox:'0 0 1140 660',role:'img','data-act':p.action,'data-id':p.id,'data-frames':propFrames}))root.setAttribute(attr,value)
 element(root,'title',{},p.name+' · '+p.def.line)
 element(root,'desc',{},'奶影工坊 · 四件小戏 · '+propFrames+' 帧，每秒 30 帧')
 $('background').value=p.def.scene;skin=0;build()
 const layered=!!setNow
 if(layered){applySet(true);prepareSet()}
 const stage=$('backdrop').cloneNode(true),front=$('overstage').cloneNode(true)
 for(const g of [stage,front]){
  g.removeAttribute('style')
  g.querySelectorAll('#set-butterfly,[data-pole="butterfly"]').forEach(n=>n.remove())
  if(layered)bakeSet(g,propFrames,propFrames/fps)
 }
 root.append($('scene').firstElementChild.cloneNode(true))
 const scaled={transform:'scale('+sx+' 1)'}
 ;(layered?root:group(root,scaled)).append(stage)
 group(root,scaled).append($('glow').cloneNode())
 const rods=group(root,{id:'shafts'}),actorsLayer=group(root),channels=[]
 function register(g,role,label,part,point,path,eye='origin'){
  for(const [key,value] of Object.entries({rod:role,eye,anchor:'play-'+part,local:point.join(' ')}))g.setAttribute('data-'+key,value)
  for(const v of path){
   checkRodReach(v,860)
   const x=v[0]-(580-v[1])*Math.tan(v[2]*rad)
   rodAssert(x>0&&x<1140,'签尾超出影窗')
  }
  channels.push({name:g.id,role,label,part,path,eye,badgeY:565})
 }
 for(const {k,id,data} of cast){
  skin=actors.findIndex(a=>a.id===id);build()
  const c=mountPerformer(kit,actorsLayer,rods,k,id,data)
  bodyRodPins.forEach((pin,i)=>{
   const path=data.map(m=>{
    const v=m['stick'+i]
    rodAssert(rodGap(v,m[pin])<.001,'人物签头脱眼')
    return [...duelWorld(k,v),v[2]*(k?1:-1)]
   })
   register(c.querySelector('#rods'+k+'-stick'+i),i?'hand':'main',['主','远','近'][i],id+'-'+pin,[0,0],path)
  })
 }
 const labels={fold:['甲','乙'],serve:['杯'],thrust:['枪'],pass:['球']}
 for(const i of p.pins.map((_,i)=>i).reverse()){
  const target=p.pins[i].slice(2),head=seq.map(v=>v.heads[i])
  const path=head.map((v,f)=>[...v,rodAngle(v,target,Array.from({length:10},(_,j)=>head[Math.max(0,f-1-j)]),.55)])
  const g=group(rods,{id:'pole'+i,stroke:'#36170e','stroke-linecap':'round'})
  element(g,'path',{d:'M0 0V860','stroke-width':4.3})
  element(g,'path',{d:'M-.7 0V860',stroke:'#a76838','stroke-width':1.35})
  element(g,'path',{d:'M0 0V14','stroke-width':6.5})
  element(g,'path',{d:'M-2 6H2M-2 10H2',stroke:'#fdc45e','stroke-width':1.6})
  movePart(g,path.map(v=>[...v,1,1,0]))
  register(g,'weapon',labels[p.action][i],i?'leaf':'object',p.pins[i].slice(0,2),path,i?'guide':'pole')
 }
 element(root,'use',{href:'#shafts',opacity:.14})
 if(p.action==='serve'){
  teaTable(kit,root)
  // The apron of the fixed tea table covers the legs and far sleeve.
  // Keep the working arm on the audience side throughout the pickup.
  const layer=actorsLayer.firstElementChild
  const sleeve=group(root,{transform:layer.getAttribute('transform')})
  const outline=layer.querySelector('#'+lead+'-puppet').cloneNode(false)
  outline.removeAttribute('id');sleeve.append(outline)
  for(const key of ['upper','fore','palm'])outline.append(layer.querySelector('#'+lead+'-'+key))
 }
 const back=group(root,{id:'heels'}),object=group(root,{id:'object','data-prop':p.id,'data-joint':p.joint}),tips=group(root,{id:'fingers'})
 movePart(object,seq.map(v=>[...v.pose,1,1,0]))
 for(const source of p.svg.children){
  const child=document.importNode(source,true)
  if(child.dataset.eye==='guide'){
   const leaf=group(object,{id:'leaf'})
   leaf.append(child)
   movePart(leaf,seq.map(v=>[0,0,v.spread,1,1,0]))
  }else{
   object.append(child)
   if(child.hasAttribute('data-rib'))movePart(child,seq.map(v=>[0,0,v.spread*(+child.dataset.rib)/(p.ribs-1),1,1,0]))
  }
 }
 for(const {k,folk,tracks} of cast)tracks.forEach((tr,i)=>mountGrip(kit,back,tips,'hand'+k+'-'+i,p.holds[i],tr,folk))
 if(layered)root.append(front)
 group(root,scaled).append($('frame').cloneNode(true))
 const board=group(root,{fill:'#ffdfa8','font-family':'Noto Serif CJK SC, serif','text-anchor':'middle','font-weight':600})
 element(board,'rect',{x:102,y:595,width:936,height:59,rx:6,fill:'#351816',stroke:'#b77843','stroke-width':2})
 for(const [x,title] of [[222,'奶影工坊'],[918,p.def.line]]){
  element(board,'text',{x,y:633,'font-size':24,'letter-spacing':5,fill:'#e6a962'},title)
 }
 for(const x of [335,805])element(board,'path',{d:'M'+x+' 616l8 8-8 8-8-8Z',fill:'#e8a351'})
 steps.forEach(([start],i)=>{
  const t=element(board,'text',{x:570,y:635,'font-size':28,'letter-spacing':3},propCaptions[p.action][i])
  animate(t,'opacity',seq.map((_,f)=>+(f>=start&&f<(steps[i+1]?.[0]??propFrames))))
 })
 const texture=$('scene').lastElementChild.cloneNode(true)
 texture.setAttribute('width',W);root.append(texture)
 drawRodInspection(kit,channels)
 const marks=group(root,{id:'holds',display:'none',stroke:'#411b15','stroke-width':2})
 for(const {k,tracks} of cast)tracks.forEach((tr,j)=>{
  const g=group(marks)
  const link=element(g,'line',{stroke:'#ffd55b','stroke-dasharray':'3 2','stroke-width':2.5})
  const dot=element(g,'circle',{r:5,fill:'#ffdf64'})
  const at=tr.map(v=>v.at),w=tr.map(v=>v.wrist)
  for(const [key,pts,index] of [['x1',at,0],['y1',at,1],['x2',w,0],['y2',w,1]])animate(link,key,pts.map(pt=>+pt[index].toFixed(3)))
  movePart(dot,at.map(v=>[...v,0,1,1,0]))
  animate(g,'opacity',tr.map(q=>+q.closed))
 })
 prefixIds(root,'play-')
 return root
}
function propExport(svg,inspection=false){
 const clone=svg.cloneNode(true)
 for(const id of ['inspection','holds']){
  const layer=clone.querySelector('#play-'+id)
  if(inspection){
   layer.setAttribute('display','inline')
   for(const node of layer.children)node.removeAttribute('display')
  }else layer.remove()
 }
 return xmlText(clone)
}
function holdPlayer(){
 const dialog=$('holdStage'),menu=$('holdChoose'),casting=$('holdCast'),scope=$('holdScope')
 const cut=$('holdCut'),time=$('holdTime'),message=$('holdMessage'),tools=$('holdRods')
 const hints={
  fold:'拈住扇根。红签扣定骨，紫签牵末骨。各片扇骨绕轴开合。',
  serve:'托住杯足，拇指扶盏。红签接外侧，落案后仍在原位。',
  thrust:'后手环握，前手托杆。两腕同进退，红签扣在握位之间。',
  pass:'左掌抛，右掌接。球签始终连在吊耳，双方腕签留在各自掌上。'
 }
 let svg,p,leader,wasPlaying,playing,raf,last,clock,f,zoom=false,check=false
 const $part=name=>svg.querySelector('#play-'+name)
 const label=q=>q.name+' · '+q.def.line
 function add(q){
  const option=document.createElement('option')
  option.value=q.id;option.textContent=label(q);menu.append(option)
 }
 propLibrary.forEach(add)
 const tape=n=>'F'+String(n).padStart(3,'0')
 function paint(i){
  f=i;time.value=f
  svg.setCurrentTime((f+.02)/fps)
  $('holdClock').textContent=tape(f)+'  '+(f/fps).toFixed(2)+' s'
  const which=propBeats[p.action].findLastIndex(([start])=>f>=start)
  Array.from($('holdKeys').children).forEach((b,j)=>b.classList.toggle('active',j===which))
  if(zoom){
   const crop={fold:'360 74 540 313',serve:'356 119 520 301',thrust:'228 101 630 365',pass:'206 35 728 422'}
   if(p.action==='pass'){
    const u=smooth((f-32)/42)
    crop.pass=(182+256*u)+' '+(119-99*Math.sin(pi*u))+' 520 301'
   }
   svg.setAttribute('viewBox',crop[p.action])
  }else svg.setAttribute('viewBox','0 0 1140 660')
 }
 function go(n,runNow=false){
  playing=runNow;clock=Math.max(0,Math.min(propFrames-1,n))
  $('holdPlay').textContent=playing?'暂停':'播放'
  last=performance.now();paint(clock)
 }
 function tick(now){
  if(playing){
   clock=(clock+Math.max(0,now-last)/1000*fps*+$('holdRate').value)%propFrames
   if(f!==Math.floor(clock))paint(Math.floor(clock))
  }
  last=now;raf=requestAnimationFrame(tick)
 }
 function inspect(){
  for(const [id,active] of [['holdZoom',zoom],['holdRods',check]]){
   $(id).setAttribute('aria-pressed',active);$(id).classList.toggle('active',active)
  }
  scope.hidden=!check
  const lines=$part('inspection')
  lines.setAttribute('display',check?'inline':'none')
  $part('holds').setAttribute('display',check?'inline':'none')
  let n=0
  for(const g of lines.children){
   const active=scope.value==='all'||scope.value===g.dataset.inspect||scope.value===g.dataset.piece
   g.setAttribute('display',active?'inline':'none');if(active)n++
  }
  const count=lines.children.length
  $('holdCount').textContent=(check?'高亮 '+n+' / ':'')+'在场 '+count+' 签　·　道具 '+p.pins.length+' 签'
  $('holdHint').textContent=hints[p.action]+(check?' 金色为主签，青色为腕签，黄点为握位。':'')
  for(const [name,show] of [['fingers',cut.value==='all'],['object',cut.value!=='heel'],['heels',cut.value!=='prop']]){
   $part(name).setAttribute('display',show?'inline':'none')
  }
  paint(f)
 }
 function load(q,lead,start,play,prepared){
  const next=prepared||makeShow(()=>composeProp(q,lead))
  svg=next;p=q;leader=lead;casting.value=lead;menu.value=q.id
  $('holdView').replaceChildren(svg)
  svg.pauseAnimations()
  const keys=$('holdKeys')
  keys.replaceChildren()
  for(const [n,title] of propBeats[q.action]){
   const b=document.createElement('button')
   b.innerHTML=title+'<span>'+tape(n)+'</span>';b.onclick=()=>go(n);keys.append(b)
  }
  for(const opt of [...scope.options].slice(-2))opt.hidden=opt.disabled=p.action!=='fold'
  if(scope.selectedOptions[0]?.disabled)scope.value='all'
  go(start,play);inspect()
 }
 function choose(q,lead,start,play){
  message.textContent=''
  try{load(q,lead,start,play)}
  catch(e){casting.value=leader;menu.value=p.id;message.textContent=e.message}
 }
 $('openProps').onclick=()=>{
  wasPlaying=run;pause(true)
  try{
   message.textContent='';cut.value='all'
   load(p||propLibrary[0],leader||'naiying',0,true)
   dialog.showModal();raf=requestAnimationFrame(tick)
  }catch(e){pause(!wasPlaying);$('message').textContent=e.message}
 }
 menu.onchange=()=>choose(propLibrary.find(a=>a.id===menu.value),leader,0,playing)
 casting.onchange=()=>choose(p,casting.value,f,playing)
 $('holdClose').onclick=()=>dialog.close()
 dialog.onclose=()=>{cancelAnimationFrame(raf);$('holdView').replaceChildren();pause(!wasPlaying)}
 $('holdPlay').onclick=()=>go(f,!playing)
 $('holdNext').onclick=()=>go(f+1)
 $('holdPrev').onclick=()=>go(f-1)
 time.oninput=()=>go(+time.value)
 tools.onclick=()=>{check=!check;inspect()}
 $('holdZoom').onclick=()=>{zoom=!zoom;inspect()}
 scope.onchange=cut.onchange=inspect
 $('holdRaw').onclick=()=>download(p.id+'.svg',p.source)
 function film(proof){
  const clone=svg.cloneNode(true)
  clone.setAttribute('viewBox','0 0 1140 660')
  for(const layer of ['heels','fingers','object'])clone.querySelector('#play-'+layer).removeAttribute('display')
  return propExport(clone,proof)
 }
 for(const [id,proof] of [['holdProof',true],['holdOut',false]])$(id).onclick=()=>
  download(p.name+(proof?'-操签':'-演出')+'.svg',film(proof))
 $('holdGif').onclick=()=>{
  const resume=playing
  go(f)
  openGif(film(false),p.name,()=>go(f,resume))
 }
 $('holdIn').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  try{
   if(file.size>160000)throw Error('道具文件过大')
   const candidate=parseGripAsset(await file.text())
   if(propLibrary.some(v=>v.source===candidate.source)){
    choose(propLibrary.find(v=>v.id===candidate.id),leader,0,false)
    message.textContent='已切换到库中相同的道具。';return
   }
   if(propLibrary.some(v=>v.id===candidate.id))throw Error('这个标识已存在，请为新皮片设置独立的 data-id')
   // Validate the whole stroke for both casts before modifying the library.
   const prepared=makeShow(()=>{rehearseProp(candidate,leader==='naiying'?'naihua':'naiying');return composeProp(candidate,leader)})
   propLibrary.push(candidate);library.handProps.push(candidate.source);add(candidate)
   cut.value='all';load(candidate,leader,0,false,prepared)
   message.textContent='已收入道具库。返回后点「保存工坊」可一并带走。'
  }catch(err){message.textContent='导入失败 · '+err.message}
 }
}
holdPlayer()
