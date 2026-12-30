function draw(){
 const m=pose(t)
 for(const [id,a] of Object.entries(m)){
  $(id).setAttribute('transform',transform(...a))
  if(a[6]!=null)$(id).setAttribute('opacity',a[6])
 }
 updatePaths(t)
 $('guides').innerHTML=($('bones').checked?bones(t):'')+($('anchors').checked&&!$('split').checked?marks(m):'')
 deskMarks()
 $('time').value=Math.floor(t*fps+1e-6)
 $('clock').textContent=t.toFixed(2)+' / '+dur[act].toFixed(2)+' s'
 $('now').textContent=names[clipAt(Math.floor(t*fps+1e-6))[0]]
}
function encode(){
 const copy=$('stage').cloneNode(true)
 copy.querySelector('#guides').remove()
 const seq=Array.from({length:frames[act]},(_,i)=>pose(i/fps))
 // Sample rigid poses on the same frame clock as the player. Discrete
 // transforms preserve handedness at a flip and keep every pin registered.
 const timeKey=i=>i?((i-.01)/seq.length).toFixed(8):0
 for(const id of Object.keys(seq[0])){
  const obj=copy.querySelector('#'+id)
  obj.removeAttribute('transform')
  const channels=[['translate',a=>a[0]+' '+a[1]],['rotate',a=>a[2]],['scale',a=>a[4]+' '+a[3]]]
  if(seq[0][id][6]!=null)channels.push(['opacity',a=>a[6]])
  for(const [type,fn] of channels){
   const alpha=type==='opacity'
   const el=document.createElementNS(xmlNS,alpha?'animate':'animateTransform')
   const values=seq.map(a=>fn(a[id]))
   const keys=[]
   values.forEach((v,i)=>{if(!i||v!==values[i-1])keys.push(i)})
   const constant=keys.length===1
   if(constant&&alpha){obj.setAttribute('opacity',values[0]);continue}
   const attrs={dur:dur[act]/Number($('speed').value)+'s',repeatCount:'indefinite',calcMode:'discrete',
     values:keys.map(i=>values[i]).join(';'),attributeName:alpha?'opacity':'transform'}
   if(!constant)attrs.keyTimes=keys.map(timeKey).join(';')
   if(!alpha)Object.assign(attrs,{type,additive:'sum'})
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
   obj.append(el)
  }
 }
 exportPaths(copy)
 return new XMLSerializer().serializeToString(copy)
}
function download(name,data,mime='image/svg+xml'){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([data],{type:mime+';charset=UTF-8'}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
function instruction(){
 return {actor:actor().key,skin:actor().name,action:names[act],scene:$('background').value,
 land:$('land').checked,speed:+$('speed').value,offsets:mods}
}
function sync(){
 syncStage()
 syncActions()
 $('time').max=frames[act]-1
 for(const [id,n] of [['skins',skin],['actions',act]])Array.from($(id).children).forEach((b,i)=>{
  b.classList.toggle('active',i===n);b.setAttribute('aria-pressed',i===n)
 })
 $('editor').value=JSON.stringify(instruction(),null,2)
 draw()
}
function pause(b){run=!b;$('play').textContent=b?'播放':'暂停'}
function selectAction(i){
 act=i;t=0;pause(false);sync()
}
let selectedGroup=0
groups.forEach(([name,start,end],i)=>{
 const b=document.createElement('button')
 b.textContent=name+' '+(end-start)
 b.onclick=()=>selectAction(start)
 $('categories').append(b)
})
names.forEach((name,i)=>{
 const b=document.createElement('button')
 b.textContent=name
 b.title=name+' · '+dur[i].toFixed(1)+' 秒'
 b.onclick=()=>selectAction(i)
 $('actions').append(b)
})
function syncActions(){
 if(groupOf(act)>=0)selectedGroup=groupOf(act)
 for(const [i,b] of Array.from($('categories').children).entries()){
  b.setAttribute('aria-pressed',i===selectedGroup)
 }
 for(const [i,b] of Array.from($('actions').children).entries()){
  b.hidden=groupOf(i)>=0&&groupOf(i)!==selectedGroup
 }
 $('keyPose').hidden=!accents[act]
 $('cue').textContent=accents[act]?.[1]||playlists[act].length+' 个动作 · '+dur[act].toFixed(1)+' 秒'
}
$('keyPose').onclick=()=>{pause(true);t=accents[act][0]/fps;draw()}

const limits=[[0,100],[-15,18],[0,100],[-8,8],[-14,14],[-32,22],[-12,12]]
$('knobs').innerHTML=['闭眼程度','抬臂角度','下蹲深度','身体前倾','头部点动','远臂摆动','腹片转角（°）'].map((name,i)=>`<label>${name}<output id="v${i}">0</output><input type="range" id="m${i}" min="${limits[i][0]}" max="${limits[i][1]}" value="0"></label>`).join('')
function sliders(){mods.forEach((v,i)=>{$('v'+i).textContent=v;$('m'+i).value=v});sync()}
mods.forEach((_,i)=>$('m'+i).oninput=e=>{pause(true);mods[i]=+e.target.value;sliders()})
$('reset').onclick=()=>{mods.fill(0);t=0;pause(true);sliders()}
const title=()=>actor().id+'-v'+actor().version+'-'+sceneName()+'-'+names[act]
$('save').onclick=()=>{
 const still=$('stage').cloneNode(true)
 still.querySelector('#deskMarks')?.remove()
 download(title()+'-定格.svg',xmlText(still))
}
$('exp').onclick=()=>download(title()+'.svg',encode())
function loadPreset(o){
 const a=names.indexOf(o.action==='连播'?'全部连播':o.action)
 const s=o.actor?actors.findIndex(x=>x.key===o.actor):o.skin==='原版奶蛙'?skin:actors.findIndex(x=>x.name===o.skin)
 const m=o.offsets??[0,0,0,0,0,0,0]
 if(Array.isArray(m)&&m.length===4)m.push(0,0,0)
 if(a<0||s<0||![1,.5,.25].includes(o.speed??1)||!Array.isArray(m)||m.length!==7||!m.every((x,i)=>Number.isFinite(x)&&x>=limits[i][0]&&x<=limits[i][1]))throw Error('检查角色版本、动作、速度和七项微调值')
 const scene=o.scene??defaultStage
 if(!stageById(scene)||!['boolean','undefined'].includes(typeof o.land))throw Error('检查幕景编号与衬景开关')
 $('background').value=scene;$('land').checked=o.land??true
 skin=s;act=a;t=0;mods=m;$('speed').value=o.speed??1;build();sliders();pause(false)
}
$('apply').onclick=()=>{try{loadPreset(JSON.parse($('editor').value));$('info').textContent='已载入'}catch(e){$('info').textContent=e.message}}
$('play').onclick=()=>pause(run)
$('speed').onchange=sync
$('time').oninput=e=>{pause(true);t=e.target.value/fps;draw()}
for(const [id,d] of [['next',1],['prev',-1]])$(id).onclick=()=>{pause(true);t=Math.max(0,Math.min(frames[act]-1,Math.floor(t*fps+1e-6)+d))/fps;draw()}
for(const id of ['bones','anchors','drag','lighting','rods','split'])$(id).onchange=draw
function tick(n){
 if(run){t=(t+Math.min(.1,(n-last)/1000)*$('speed').value)%dur[act];draw()}
 last=n;requestAnimationFrame(tick)
}
setupDesk();stageControls();actorMenu();assetControls();build();stageThumbnails();sync()
if(library.preset)loadPreset(library.preset)
requestAnimationFrame(tick)
