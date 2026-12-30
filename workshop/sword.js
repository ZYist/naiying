// 奶影学剑. Stage units, degrees, integer frames at 30 fps.
// An object has one driver at a time. No integration or per-frame scaling.
const duelLength=468
const duelCues=[[22,'合掌'],[55,'出鞘'],[120,'架棍'],[181,'挑剑'],[182,'换签'],[197,'飞转'],[222,'落定'],[349,'捧腹']]
const duelPoint=([x,y,r],u,v=0)=>[x+u*Math.cos(r*rad)-v*Math.sin(r*rad),y+u*Math.sin(r*rad)+v*Math.cos(r*rad)]
const duelTrack=(f,keys)=>keys[0].slice(1).map((_,i)=>beat(f,keys.map(k=>[k[0],k[i+1]])))
const onRack=[313,354,149]
const unsheathed=[...duelPoint(onRack,-155),149]
const lockPose=[470,306,-25],liftPose=[468,288,-38]
const weaponParts=Object.fromEntries(Object.entries(library.weapons).map(([id,source])=>{
 const svg=new DOMParser().parseFromString(source,'image/svg+xml').documentElement
 return [id,{svg,pin:nums(svg.dataset.wrist)}]
}))
const swordPin=weaponParts.jian.pin,staffPin=weaponParts.staff.pin
const staffSpacing=nums(weaponParts.staff.svg.dataset.second)[0]
const tipLength=nums(weaponParts.jian.svg.dataset.tip)[0]
function weaponPose(f){
 const grip=f>=22&&f<182,flight=f>=182&&f<222
 let sword=duelTrack(f,[
  [0,...onRack],[32,...onRack],[54,...unsheathed],[57,...unsheathed],
  [64,424,331,92],[72,429,343,13],[83,432,309,-70],[88,433,318,-61],
  [102,433,318,-61],[110,450,300,-68],[112,450,300,-68],[118,460,304,-46],[120,...lockPose],
  [126,...lockPose],[128,455,306,-46],[138,418,306,-74],[143,425,316,-66],[150,425,316,-66],
  [157,450,300,-68],[159,450,300,-68],[164,460,304,-46],[166,...lockPose],[172,...lockPose],[181,...liftPose]
 ])
 // Blade and staff meet at an authored crossing. The staff pivots under the
 // sword with 51 units of the distal end protruding beyond that crossing.
 function block(s,a){
  const [x,y]=duelPoint(s,154)
  return [x-190*Math.cos(a*rad),y-190*Math.sin(a*rad),a]
 }
 const guard=block(lockPose,-138),lift=block(liftPose,-131)
 let staff=duelTrack(f,[
  [0,753,372,-120],[29,753,372,-120],[53,742,380,-126],[68,752,371,-117],
  [90,765,374,-109],[111,765,374,-109],[118,757,370,-126],[120,...guard],[126,...guard],[128,757,370,-126],
  [137,767,373,-107],[147,761,380,-113],[158,761,380,-113],
  [164,757,370,-126],[166,...guard],[172,...guard],[181,...lift],[189,763,350,-111],
  [200,770,365,-111],[218,759,371,-113],[228,756,384,-124],[264,756,384,-124],[283,754,374,-119]
 ])
 if(f>=166&&f<=181)staff=block(sword,beat(f,[[172,-138],[181,-131]]))
 if(flight){
  // Catch the loose hilt with a prop rod. Turn about the blade's balance
  // point, preserving the release transform. End tip-first at the sill.
  const c=duelPoint(liftPose,68),u=(f-181)/41
  const a=-38-234*(u+.80*u*(1-u))
  const end=duelPoint([570,556,-272],68-tipLength)
  const center=[c[0]+(end[0]-c[0])*u+4*18*u*(1-u),c[1]+(end[1]-c[1])*u-4*127*u*(1-u),a]
  sword=[...duelPoint(center,-68),a]
 }else if(f>=222){
  const a=beat(f,[[222,-272],[225,-263],[230,-274],[235,-268],[241,-270]])
  sword=[...duelPoint([570,556,a],-tipLength),a]
 }
 return {sword,staff,grip,flight,locked:f>=120&&f<=126||f>=166&&f<=181}
}

// Mounts reflect the two unchanged puppet drawings about their local centre.
const duelX=[356,784]
function duelLocal(k,[x,y]){return [450+(k?1:-1)*(x-duelX[k]),y]}
function duelWorld(k,[x,y]){return [duelX[k]+(k?1:-1)*(x-450),y]}
function pinArm(m,k,near,point,held,openAngle=0){
 const shoulder=m[near?'upper':'reachUpper'],elbow=m[near?'fore':'reachFore']
 const target=duelLocal(k,point),scale=shoulder[3]
 const a=scale*(near?31:reachLengths[0]),b=scale*(near?Math.hypot(45,17):reachLengths[1])
 const d=Math.hypot(shoulder[0]-target[0],shoulder[1]-target[1])
 if(d<=Math.abs(a-b)||d>=a+b)throw Error('腕点超出骨长 · '+(k?'奶花':'奶影')+(near?'近':'远')+' '+d.toFixed(2))
 const [u,v]=reachAngles(shoulder,target,a,b,-1)
 shoulder[2]=u-90
 const hinge=duelPoint([shoulder[0],shoulder[1],u],a)
 elbow.splice(0,3,...hinge,v-(near?Math.atan2(17,-45)/rad:90))
 if(!near){m.far[6]=0;shoulder[6]=elbow[6]=1}
 const keys=near?['palm','cupR','nearFist','wrapR']:['farHand','cupL','fist','wrapL']
 keys.forEach((key,i)=>{
  m[key].splice(0,3,...target,openAngle)
  m[key][6]=!held&&!i?1:0
 })
}
function duelRig(k,f,w){
 const start=k?296:286
 if(f>=285){
  act=clips.findIndex(c=>c[1]==='laugh')
  return rig(Math.max(0,Math.min(161,f-start))/fps)
 }
 const B=keys=>beat(f,keys)
 const brace=B([[103,0],[112,.24],[120,1],[126,1],[139,0],[151,0],[159,.2],[166,1],[172,1],[181,1],[192,0]])
 const jump=B([[181,0],[190,1],[205,.8],[222,0]])
 const sit=B([[211,0],[222,1],[226,1],[239,.6],[275,.6],[284,0]])
 const draw=B([[28,0],[53,1],[58,1],[75,0]])
 const ready=B([[0,0],[60,0],[83,1],[111,1],[120,0],[139,1],[159,1],[166,0]])
 const dip=B([[172,0],[181,1],[189,0]])
 const blink=B([[0,0],[k?28:9,0],[k?30:11,1],[k?33:14,0],[91,0],[94,1],[97,0],
  [119,0],[120,.65],[126,.65],[129,0],[165,0],[166,.55],[172,.55],[179,0],[220,0],[222,1],[226,0],
  [k?238:252,0],[k?240:254,1],[k?243:257,0],[265,0],[267,1],[270,0]])
 const q=.11+(k?.25:.33)*brace+.12*draw+.09*ready+.36*sit-.09*jump-.16*dip
 const lean=k?-3-3*brace-2*dip+5*jump-5*sit:-1-9*brace-7*draw-4*ready+6*jump-8*sit
 const bend=k?-2-3*brace:-6*brace-4*draw-3*ready-3*sit
 const nod=B([[0,k?-1:-3],[23,k?4:-16],[29,k?4:-16],[57,6],[70,-2],[85,9],[108,3],[120,13],
  [126,13],[143,4],[165,9],[172,10],[192,k?20:25],[201,k?20:25],[222,-14],[246,-14],[259,10],[271,10],[279,0]])
 const step=B([[28,0],[48,1],[214,1],[228,0]])
 const m=assemble({q,lean,bend,nod,blink,bob:0,wave:0,
  far:B([[0,0],[32,-24],[55,-60],[70,-37],[89,-8],[110,9],[120,-51],[126,-51],[140,-7],[159,9],[166,-51],[172,-51],[190,8],[198,-20],[207,-21],[224,-5],[248,-9],[277,0]]),
  hip:k?-5*brace:-11*brace-5*draw-3*ready,
  jaw:jump*18+sit*6+4*draw,
  feet:{L:[-(k?11:17)*step,-10*Math.sin(Math.PI*step),-5*Math.sin(Math.PI*step)]},
  ribbon:7*step-16*jump+3*Math.sin(f/6)})
 if(k){
  pinArm(m,1,true,duelPoint(w.staff,...staffPin),true)
  pinArm(m,1,false,duelPoint(w.staff,staffSpacing+staffPin[0],staffPin[1]),true)
 }else{
  const grab=duelPoint(onRack,...swordPin),release=duelPoint(liftPose,...swordPin)
  const hand=w.grip?duelPoint(w.sword,...swordPin):duelTrack(f,[
   [0,382,369],[6,382,369],[21,...grab],[181,...release],[183,452,278],
   [192,391,273],[204,373,309],[223,438,358],[231,424,369],[250,424,369],[264,408,347],[284,388,367]
  ])
  pinArm(m,0,true,hand,w.grip,B([[0,-14],[20,-186],[181,54],[195,43],[221,-23],[245,-20],[262,14],[284,-16]]))
 }
 return m
}

// The heel is glued to the wrist pin. The four fingers are separate front
// leather, leaving small gaps through which the wrapping can be seen.
function gripPlates(kit,back,front,key,staff,offset,pin,seq){
 const {group,element,movePart}=kit
 const ink=staff?'#69351b':'#170f0a',edge=staff?'#ffbd59':'#cb8139'
 for(const [i,base] of [back,front].entries()){
  const g=group(base,{id:key+(i?'-fingers':'-palm'),fill:ink,stroke:'#27120c','stroke-width':1.6,'stroke-linejoin':'round'})
  movePart(g,seq.map(([x,y,r,visible])=>[...duelPoint([x,y,r],offset),r,1,1,0,+visible]))
  const side=group(g,{transform:'scale(1 '+(staff?1:-1)+')'})
  if(!i){
   element(side,'path',{d:'M-16 -3Q-17 -13 -7 -13L9 -12Q17 -11 16 1L13 13Q11 21 1 21L-11 20Q-21 16 -16 -3Z'})
   element(g,'circle',{cx:pin[0],cy:pin[1],r:7,fill:ink})
  }else{
   for(const j of [0,1,2,3]){
    const x=-15+j*7.5
    element(side,'rect',{x,y:-10+(j===0||j===3?2:0),width:7.8,height:17,rx:3.6,'stroke-width':1.1,stroke:edge})
   }
   element(side,'path',{d:'M14 13Q20 7 12 1L1 -2Q-6 -2 -5 3Q-5 7 3 8L5 12',stroke:edge,'stroke-width':1.5})
   element(g,'circle',{cx:pin[0],cy:pin[1],r:3.9,fill:'#eca03b'})
   element(g,'circle',{cx:pin[0],cy:pin[1],r:1.4,fill:'#411915',stroke:'none'})
  }
 }
}
function swordRack(kit,base){
 const {element,group}=kit
 const rack=group(base,{id:'rack',fill:'#7b2917',stroke:'#361610','stroke-width':2,'stroke-linejoin':'round'})
 for(const [x,y] of [[173,438],[263,384]]){
  element(rack,'path',{d:`M${x-7} ${y}l2 17V520l-15 14v7h40v-7l-15 -14V${y+17}l2 -17Z`})
  element(rack,'path',{d:`M${x} ${y+14}V520m-9 -9h18m-17 5h16M${x-15} 536h30`,stroke:'#e29338',fill:'none'})
 }
 element(rack,'path',{d:'M151 539h132l8 11h-148ZM176 492h84v11h-84Z'})
 element(rack,'path',{d:'M157 544h116M182 497h72',stroke:'#ffbe54'})
 const sleeve=group(rack,{id:'sheath',transform:'translate('+onRack.slice(0,2).join(' ')+') rotate('+onRack[2]+')',fill:'#194340'})
 element(sleeve,'path',{d:'M35 -13L180 -10Q207 -8 191 6L181 10L35 13Z'})
 for(const u of [34,62,163,183])element(sleeve,'rect',{x:u,y:-14,rx:2,width:10,height:28,fill:'#dfa143'})
 element(sleeve,'path',{d:'M48 0L53 -5L58 0L53 5ZM82 0Q99 -13 109 0T136 0T155 0M91 0Q99 -7 100 0T85 5M117 0L122 -5L127 0L122 5ZM138 2Q148 -7 150 0T137 5',fill:'none',stroke:'#ffbe54','stroke-width':2})
}
function composeSword(){
 const kit=filmKit(duelLength/fps)
 const {root,W,sx,element,group,animate,prefixIds,movePart}=kit
 const seq=Array.from({length:duelLength},(_,f)=>weaponPose(f))
 const visible=(el,fn)=>animate(el,'opacity',seq.map((w,f)=>+fn(w,f)))
 const fixed=(el,fn)=>movePart(el,seq.map((w,f)=>[...fn(w,f),1,1,0]))
 root.setAttribute('viewBox','0 0 '+W+' 660')
 root.setAttribute('width',W);root.setAttribute('height',660)
 root.setAttribute('role','img')
 element(root,'title',{},'奶影学剑 · 奶影工坊')
 element(root,'desc',{},'奶影拔剑，奶花架棍。再挑一记，剑翻过半空，直插台口。两人相顾大笑。')
 $('background').value='garden';skin=0;build();setStage('garden');applySet(true);prepareSet()
 const stage=$('backdrop').cloneNode(true),front=$('overstage').cloneNode(true)
 for(const el of [stage,front]){
  el.removeAttribute('style')
  el.querySelectorAll('#set-butterfly,[data-pole="butterfly"]').forEach(node=>node.remove())
  bakeSet(el,duelLength,duelLength/fps)
 }
 root.append($('scene').firstElementChild.cloneNode(true),stage)
 group(root,{transform:'scale('+sx+' 1)'}).append($('glow').cloneNode())
 const rods=group(root),cast=group(root)
 const poses=[]
 for(const [k,id] of ['naiying','naihua'].entries()){
  skin=actors.findIndex(a=>a.id===id);build()
  const data=seq.map((w,f)=>duelRig(k,f,w))
  data.forEach((m,i)=>addRods(m,Array.from({length:10},(_,n)=>data[Math.max(0,i-1-n)])))
  poses.push(data)
  const mount={transform:'translate('+duelX[k]+' 0) scale('+(k?1:-1)+' 1) translate(-450 0)'}
  const a=group(cast,{...mount,'data-actor':actor().key}),c=group(rods,mount)
  const puppet=$('puppet').cloneNode(true),canes=$('canes').cloneNode(true),pool=$('pool').cloneNode()
  for(const node of [puppet,canes,pool])node.removeAttribute('style')
  a.append(pool,puppet);c.append(canes)
  for(const key of Object.keys(data[0])){
   const part=key==='pool'?pool:(key.startsWith('stick')?canes:puppet).querySelector('#'+key)
   movePart(part,data.map(m=>m[key]))
  }
  prefixIds(c,'rods'+k+'-');prefixIds(a,id+'-')
 }
 // A separate rod takes the hilt on the first open-hand frame. Its lower
 // end trails the pin, then becomes still when the tip is planted.
 const pole=group(rods,{id:'prop-rod',stroke:'#2d1414'})
 element(pole,'path',{d:'M0 0V850','stroke-width':3.5})
 element(pole,'path',{d:'M0 0V22','stroke-width':6})
 fixed(pole,({sword:[x,y]},f)=>[x,y,Math.atan2(seq[Math.max(0,f-3)].sword[0]-520,790-y)/rad])
 visible(pole,w=>w.flight)
 const tools=group(root,{id:'equipment'})
 visible(tools,(_,f)=>f<285)
 const palms=group(tools),metal=group(tools),fingers=group(tools)
 function mountWeapon(id){
  const el=group(metal,{id})
  const svg=weaponParts[id].svg.cloneNode(true)
  el.append(...Array.from(svg.children))
  fixed(el,w=>id==='jian'?w.sword:w.staff)
 }
 mountWeapon('staff');mountWeapon('jian')
 gripPlates(kit,palms,fingers,'jian',false,0,swordPin,seq.map(w=>[...w.sword,w.grip]))
 for(const [key,u] of [['rear',0],['lead',staffSpacing]]){
  gripPlates(kit,palms,fingers,key,true,u,staffPin,seq.map(w=>[...w.staff,true]))
 }
 swordRack(kit,tools)
 const eye=group(tools,{id:'prop-eye'})
 element(eye,'circle',{r:4,fill:'#f3b340',stroke:'#421607','stroke-width':1.6})
 element(eye,'circle',{r:1.6,fill:'#421607'})
 fixed(eye,w=>w.sword)
 visible(eye,(_,f)=>f>=182)
 const flash=group(tools,{id:'spark'})
 fixed(flash,w=>[...duelPoint(w.sword,154),0])
 visible(flash,(_,f)=>[120,121,122,166,167,168,179,180].includes(f))
 for(const a of [-89,-48,5,91,131,183]){
  element(flash,'path',{d:'M13 0L34 -3L46 0L31 2Z',fill:'#ffe67a',stroke:'#a63510','stroke-width':1.5,transform:'rotate('+a+')'})
 }
 root.append(front)
 group(root,{transform:'scale('+sx+' 1)'}).append($('frame').cloneNode(true))
 const board=group(root,{fill:'#ffdda3','font-family':'Noto Serif CJK SC, Songti SC, SimSun, serif','text-anchor':'middle','font-weight':600})
 element(board,'rect',{x:102,y:595,width:936,height:59,rx:6,fill:'#351816',stroke:'#b77843','stroke-width':2})
 for(const [x,title] of [[222,'奶影工坊'],[918,'奶影学剑']]){
  element(board,'text',{x,y:633,'font-size':25,'letter-spacing':6,fill:'#e6a962'},title)
 }
 for(const x of [335,805]){
  element(board,'path',{d:'M'+x+' 607v35',stroke:'#b77843'})
  element(board,'path',{d:'M'+x+' 617l7 7-7 7-7-7Z',fill:'#ecaa53'})
 }
 const lines=[[0,'师父，请赐教！'],[66,'手要稳。'],[104,'看剑！'],[139,'再来！'],[182,'哎——'],[220,'……'],[249,'剑倒是站稳了。'],[289,'哈哈哈哈！']]
 lines.forEach(([start,name],i)=>{
  const label=element(board,'text',{x:570,y:634,'font-size':28,'letter-spacing':3},name)
  visible(label,(_,f)=>f>=start&&f<(lines[i+1]?.[0]??duelLength))
 })
 const texture=$('scene').lastElementChild.cloneNode(true)
 texture.setAttribute('width',W);root.append(texture)
 const dim=element(root,'rect',{x:0,y:0,width:W,height:660,fill:'#27120c'})
 animate(dim,'opacity',seq.map((w,f)=>+beat(f,[[0,0],[277,0],[284,1],[286,1],[294,0],[456,0],[467,.98]]).toFixed(3)))
 // The inspection layer is normally hidden. It never affects the rig.
 const guide=group(root,{id:'guide',display:'none',fill:'#45f2e1',stroke:'#12292b','stroke-width':2})
 function pin(vals,r,color){
  const g=group(guide)
  element(g,'circle',{r,fill:color})
  fixed(g,(_,f)=>[...vals[f],0])
  return g
 }
 for(const [k,near] of [[0,true],[1,true],[1,false]]){
  const chain=near?['upper','fore','palm']:['reachUpper','reachFore','farHand']
  const pts=poses[k].map(m=>chain.map(id=>duelWorld(k,m[id]).map(v=>+v.toFixed(2))))
  const line=element(guide,'polyline',{fill:'none',stroke:'#145662','stroke-width':3})
  animate(line,'points',pts.map(row=>row.join(' ')))
  chain.forEach((_,i)=>pin(pts.map(row=>row[i]),5,'#49f4df'))
 }
 for(const u of [0,staffSpacing])pin(seq.map(w=>duelPoint(w.staff,u)),5,'#ffba29')
 pin(seq.map(w=>w.sword.slice(0,2)),5,'#ffba29')
 visible(pin(seq.map(w=>duelPoint(w.sword,154)),8,'#e73325'),w=>w.locked)
 visible(guide,(_,f)=>f<284)
 // Keep the side wings inside the opening if a host letterboxes the SVG.
 const crop=element(root.querySelector('defs'),'clipPath',{id:'viewport'})
 element(crop,'rect',{width:W,height:660})
 const windowLayer=group(root,{'clip-path':'url(#viewport)'})
 for(const el of Array.from(root.children)){
  if(el!==windowLayer&&!['defs','title','desc'].includes(el.localName))windowLayer.append(el)
 }
 prefixIds(root,'duel-')
 return root
}

function swordControls(){
 const modal=$('duel'),bar=$('duelTime'),pins=$('duelPins')
 const notes=[
  [0,'剑鞘固定在剑架上。奶影先移腕，再合掌。'],
  [22,'拇指压住缠柄，掌底托在剑后。奶花两手分握棍身，各走一根手签。'],
  [55,'剑尖刚过鞘口。先抽直，再转腕，剑身不缩短。'],
  [83,'奶影沉身蓄势。奶花的两只手随棍转动，握距保持不变。'],
  [120,'剑在前、棍在后。两件兵器在交点停七帧，再分开。'],
  [127,'撤剑再起，奶花转棍迎击。'],
  [166,'第二次交锋。奶花双腕一同上挑，两件兵器的接触点一起上移。'],
  [182,'奶影换回摊掌，独立道具签接住剑柄。手签仍跟着手腕。'],
  [222,'剑尖固定在台口，剑柄绕尖轻摆。两人先看剑，再对视。'],
  [278,'暗场撤下剑、棍与剑架。'],
  [286,'奶影先笑，奶花晚十帧跟上。原版捧腹大笑由腹片带动双掌。']
 ]
 let movie,frame,raf,running,last,clock,wasRunning,inspect=false
 bar.max=duelLength-1
 function paint(f){
  frame=f
  bar.value=f
  movie.setCurrentTime((f+.02)/fps)
  $('duelClock').textContent='F'+String(f).padStart(3,'0')+' · '+(f/fps).toFixed(2)+' s'
  $('duelPlay').textContent=running?'暂停':'播放'
  const which=duelCues.findLastIndex(([start])=>f>=start)
  Array.from($('duelKeys').children).forEach((b,i)=>b.classList.toggle('active',which===i))
  $('duelNote').textContent=(inspect&&f<284?'青点为骨眼，金点为握位，红点为交点。　':'')+notes.findLast(([start])=>f>=start)[1]
 }
 function go(f,play=false){
  running=play;last=performance.now()
  clock=Math.max(0,Math.min(f,duelLength-1))
  paint(clock)
 }
 function tickDuel(now){
  if(running){
   clock=(clock+Math.max(0,now-last)/1000*fps*+$('duelRate').value)%duelLength
   if(frame!==Math.floor(clock))paint(Math.floor(clock))
  }
  last=now
  raf=requestAnimationFrame(tickDuel)
 }
 function mark(){
  movie.querySelector('#duel-guide').setAttribute('display',inspect?'inline':'none')
  pins.setAttribute('aria-pressed',inspect)
  pins.classList.toggle('active',inspect)
 }
 for(const [f,name] of duelCues){
  const b=document.createElement('button')
  b.innerHTML=name+'<span>F'+String(f).padStart(3,'0')+'</span>'
  b.onclick=()=>go(f)
  $('duelKeys').append(b)
 }
 $('openSword').onclick=()=>{
  wasRunning=run;pause(true)
  try{
   movie=makeShow(composeSword)
   $('duelMovie').replaceChildren(movie)
   modal.showModal()
   movie.pauseAnimations();mark();go(0,true)
   raf=requestAnimationFrame(tickDuel)
  }catch(e){
   pause(!wasRunning)
   $('message').textContent='学剑试演加载失败 · '+e.message
  }
 }
 pins.onclick=()=>{inspect=!inspect;mark();paint(frame)}
 $('duelPlay').onclick=()=>go(frame,!running)
 $('duelBack').onclick=()=>go(frame-1)
 $('duelNext').onclick=()=>go(frame+1)
 bar.oninput=()=>go(+bar.value)
 $('duelClose').onclick=()=>modal.close()
 modal.onclose=()=>{cancelAnimationFrame(raf);movie.remove();pause(!wasRunning)}
 $('duelSave').onclick=()=>{
  const copy=movie.cloneNode(true)
  copy.querySelector('#duel-guide').remove()
  download('奶影学剑.svg',xmlText(copy))
 }
}
swordControls()
