// Stage editing is independent of an actor's offset controls.
let arranging=false,highlight=false,picked='',undoEntry=null,dragging=null
const activePiece=()=>setNow?.spec.pieces.find(p=>p.id===picked)
const knobsSet=[['横移',-900,900,1,''],['纵移',-660,660,1,''],['旋转',-180,180,1,'°'],['比例',10,400,1,'%']]
const knobsLight=[['亮度',0,170,1,'%','glow'],['冷暖',-100,100,1,'','tint'],['绢纹',0,100,1,'%','grain'],['远景',0,100,1,'%','distance']]
function remember(){
 if(!setNow)return
 undoEntry={set:setNow,state:structuredClone(setNow.settings)}
}
function redisplay(moved=true){
 applySet()
 if(moved)prepareSet()
 draw()
 refreshDesk()
}
function refreshDesk(){
 const enabled=!!setNow
 $('chooseGarden').hidden=enabled
 $('deskContent').hidden=!enabled
 for(const id of ['weather','propPoles','exportSet'])$(id).disabled=!enabled
 $('stage').classList.toggle('arranging',arranging&&enabled)
 $('deskName').textContent=enabled?setNow.name+' · '+setNow.spec.pieces.length+' 件':'此景为普通背景'
 if(!enabled)return
 const {settings:s,spec}=setNow
 if(!activePiece())picked=spec.pieces.find(p=>p.mode.includes('rod'))?.id||spec.pieces[0].id
 const p=activePiece(),u=s.pieces[picked]
 const picker=$('itemPicker')
 if(picker.dataset.stage!==setNow.id){
  picker.replaceChildren(...spec.pieces.map(p=>new Option(bands[p.layer]+' ｜ '+p.name+' · '+controls[p.mode],p.id)))
  picker.dataset.stage=setNow.id
 }
 picker.value=picked
 $('deskHint').textContent=s.hidden.includes(p.layer)?'所在图层已隐藏，可在下方重新显示。':'可直接拖动景物，选中时暂停。骨眼 '+p.pivot.join('，')
 $('hideItem').checked=u.off
 $('weather').checked=s.motion
 $('propPoles').checked=s.sticks
 $('undoSet').disabled=undoEntry?.set!==setNow
 Array.from($('bands').children).forEach(b=>b.setAttribute('aria-pressed',!s.hidden.includes(b.dataset.band)))
 ;[...knobsSet,...knobsLight].forEach(([,min,max,step,unit,key],i)=>{
  const value=key?s[key]:i===3?Math.round(100*u.pose[i]):u.pose[i]
  $('setRange'+i).value=value
  $('setOut'+i).textContent=value+unit
 })
}
function deskMarks(){
 if(!arranging||!setNow||(!highlight&&!$('setPins').checked&&!$('safeLine').checked&&!$('floorLine').checked))return
 const g=makeG()
 g.id='deskMarks'
 g.setAttribute('stroke','#55312a');g.setAttribute('stroke-width','1.6')
 if($('safeLine').checked)g.innerHTML+='<rect x="285" y="93" width="330" height="455" stroke-dasharray="6 4" fill="none"/>'
 if($('floorLine').checked)g.innerHTML+='<path d="M29 569H871" stroke-dasharray="6 4"/>'
 const p=activePiece()
 if($('land').checked&&p&&!setNow.settings.hidden.includes(p.layer)&&!setNow.settings.pieces[p.id].off){
  const e=tracks.find(c=>c.keys&&c.node.parentNode.id==='set-'+p.id)?.node||$('set-'+p.id)
  const m=$('stage').getScreenCTM().inverse().multiply(e.getScreenCTM())
  const q=new DOMPoint(...p.pivot).matrixTransform(m)
  if(highlight){
   const {x,y,width,height}=e.getBBox()
   const mtx=[m.a,m.b,m.c,m.d,m.e,m.f].join(' ')
   g.innerHTML+='<rect x="'+(x-4)+'" y="'+(y-4)+'" width="'+(width+8)+'" height="'+(height+8)+'" transform="matrix('+mtx+')" fill="none" stroke="#008a83" stroke-width="2" stroke-dasharray="5 4"/>'
  }
  if($('setPins').checked){
   for(const r of poles){
    if(setNow.settings.hidden.includes(r.piece.layer)||setNow.settings.pieces[r.piece.id].off)continue
    const [x,y]=propPoint(r)
    g.innerHTML+=`<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#008591" stroke-width="3"/>`
   }
   g.innerHTML+=`<path d="M${q.x-12} ${q.y}h24m-12 -12v24" stroke="#b92811" stroke-width="2"/><circle cx="${q.x}" cy="${q.y}" r="7" fill="#ffe9a1"/>`
  }
 }
 $('guides').append(g)
}
function toggleDesk(open){
 highlight=false
 arranging=open
 $('desk').hidden=!open
 $('actorDesk').hidden=open
 $('deskButton').setAttribute('aria-pressed',open)
 document.querySelector('main').classList.toggle('arranging',open)

 if(!open)bare=$('bare').checked=false
 if(open)$('land').checked=true
 refreshDesk()
 draw()
}
// Authored SVG stays inert. The root group carries the placement in both
// ordinary SVG and numeric form so re-import does not double the transform.
function arrangement(){
 const {spec,settings:s}=setNow
 const svg=new DOMParser().parseFromString(spec.source,'image/svg+xml').documentElement
 const changed=JSON.stringify(s.pieces)!==JSON.stringify(spec.base.pieces)||s.hidden.join()!==spec.base.hidden.join()
 if(!changed)return spec.source
 for(const p of spec.pieces){
  const el=svg.ownerDocument.getElementById(p.id)
  const u=s.pieces[p.id]
  el.dataset.pose=u.pose.join(' ')
  el.setAttribute('transform',placePiece(p,u.pose))
  el.dataset.off=u.off?'1':'0'
  el.setAttribute('opacity',u.off?'0':'1')
 }
 for(const k of Object.keys(bands)){
  const el=svg.querySelector('#stage-'+k)
  el.dataset.off=s.hidden.includes(k)?'1':'0'
  el.setAttribute('opacity',s.hidden.includes(k)?'0':'1')
 }
 const [a,b,c=0]=spec.version.split('.').map(Number)
 let v=c+1
 while(stages.some(entry=>entry.spec?.id===spec.id&&entry.spec.version===a+'.'+b+'.'+v))v++
 svg.dataset.version=a+'.'+b+'.'+v
 return xmlText(svg)
}
function setupDesk(){
 $('chooseGarden').onclick=()=>chooseStage(defaultStage)
 $('deskButton').onclick=()=>toggleDesk(!arranging)
 $('leaveDesk').onclick=()=>toggleDesk(false)
 $('itemPicker').onchange=e=>{highlight=true;picked=e.target.value;pause(true);refreshDesk();draw()}
 $('bare').onchange=e=>{bare=e.target.checked;draw()}
 for(const id of ['safeLine','floorLine','setPins'])$(id).onchange=draw
 for(const [id,key] of [['weather','motion'],['propPoles','sticks'],['hideItem','off']]){
  $(id).onchange=e=>{
   remember()
   const s=setNow.settings
   ;(key==='off'?s.pieces[picked]:s)[key]=e.target.checked
   redisplay(false)
  }
 }
 for(const [key,name] of Object.entries(bands)){
  const b=document.createElement('button')
  b.textContent=name;b.dataset.band=key
  b.onclick=()=>{
   remember()
   const h=setNow.settings.hidden,i=h.indexOf(key)
   if(i<0)h.push(key)
   else h.splice(i,1)
   redisplay(false)
  }
  $('bands').append(b)
 }
 ;[...knobsSet,...knobsLight].forEach(([name,min,max,step,unit,key],i)=>{
  const lab=document.createElement('label')
  lab.className='knob'
  lab.innerHTML=`${name}<input id="setRange${i}" type="range" min="${min}" max="${max}" step="${step}" aria-label="${name}"><output id="setOut${i}"></output>`
  $(key?'fixLight':'adjust').append(lab)
  const inp=lab.querySelector('input')
  inp.onpointerdown=inp.onkeydown=remember
  inp.oninput=()=>{
   pause(true)
   const s=setNow.settings
   if(key)s[key]=+inp.value
   else s.pieces[picked].pose[i]=+inp.value/(i===3?100:1)
   redisplay(!key&&poles.some(r=>r.piece.id===picked))
  }
 })
 $('restoreItem').onclick=()=>{
  remember()
  setNow.settings.pieces[picked]=structuredClone(setNow.spec.base.pieces[picked])
  redisplay()
 }
 $('allHome').onclick=()=>{
  remember()
  setNow.settings=library.layouts[setNow.id]=structuredClone(setNow.spec.base)
  redisplay()
 }
 $('undoSet').onclick=()=>{
  if(undoEntry?.set!==setNow)return
  const prev=undoEntry.state
  remember()
  setNow.settings=library.layouts[setNow.id]=prev
  redisplay()
 }
 const stage=$('stage')
 const xy=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(stage.getScreenCTM().inverse())
 stage.onpointerdown=e=>{
  if(!arranging||!setNow||e.button||!e.isPrimary)return
  const item=e.target.closest('[data-piece]')
  if(!item)return
  e.preventDefault()
  highlight=true
  picked=item.dataset.piece
  pause(true)
  dragging={point:xy(e),pose:setNow.settings.pieces[picked].pose.slice(),id:e.pointerId}
  stage.setPointerCapture(e.pointerId)
  refreshDesk();draw()
 }
 stage.onpointermove=e=>{
  if(!dragging||e.pointerId!==dragging.id)return
  if(!dragging.moved){remember();dragging.moved=true}
  const p=xy(e),{point,pose}=dragging
  const v=setNow.settings.pieces[picked].pose
  v[0]=Math.max(-900,Math.min(900,Math.round(pose[0]+p.x-point.x)))
  v[1]=Math.max(-660,Math.min(660,Math.round(pose[1]+p.y-point.y)))
  redisplay(poles.some(r=>r.piece.id===picked))
 }
 stage.onlostpointercapture=stage.onpointerup=stage.onpointercancel=()=>{dragging=null}
 $('exportSet').onclick=()=>{
  const src=arrangement(),spec=parseSet(src)
  download(spec.id+'-v'+spec.version+'.svg',src)
 }
 $('sampleSet').onclick=()=>download('spring-1.0.svg',library.stageSample)
 $('setFile').onchange=async e=>{
  try{
   const f=e.target.files[0]
   if(!f)return
   if(f.size>4000000)throw Error('请使用 4 MB 内的分层 SVG')
   loadSetFile(await f.text())
  }catch(err){$('deskStatus').textContent=err.message}
  finally{e.target.value=''}
 }
}


function loadSetFile(source){
 const before=stages.length,entry=addSet(source)
 if(stages.length>before){
  library.sets.push(source)
  addStageChoice(entry)
  stageThumbnail($('choices').lastElementChild)
 }
 chooseStage(entry.id)
 $('deskStatus').textContent='已载入 '+entry.name
}
