// naiying-stage-1. Assets are parsed as inert XML. Only local artwork may be referenced.
const bands={'sky':'天幕','far':'远景','mid':'中景','ground':'地面','props-back':'后置道具','props-front':'前置道具','front':'前景'}
const controls={fixed:'固定',hanging:'悬挂','single-rod':'单签','dual-rod':'双签','multi-rod':'多签',attached:'附着',linked:'联动',swap:'换片'}
const kinds='sky cloud terrain water building plant furniture prop lamp ornament effect ground animal'.split(' ')
const stageAttrs=new Set([...allowedAttrs,...'data-wide data-stage data-frames data-kind data-mode data-pivot data-pins data-keys data-phase data-cuts data-pose data-off'.split(' ')])
const xmlText=node=>new XMLSerializer().serializeToString(node)
const nums=s=>s.trim().split(/\s+/).map(Number)
const rows=s=>s?s.split(';').map(nums):[]
const makeG=()=>document.createElementNS(xmlNS,'g')
const homePose=()=>[0,0,0,1]
const initialSet=()=>({pieces:{},hidden:[],motion:true,sticks:false,glow:100,grain:48,tint:0,distance:100})
function parseSet(source){
 const check=(ok,msg)=>{if(!ok)throw Error('幕景 · '+msg)}
 check(source.length<=3000000&&!/<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(source),'请使用无外部声明的独立 SVG')
 const doc=new DOMParser().parseFromString(source,'image/svg+xml'),svg=doc.documentElement
 check(svg.localName==='svg'&&!doc.querySelector('parsererror'),'无法解析 SVG')
 const {stage,id,name,version,frames:period}=svg.dataset
 check(stage==='naiying-stage-1'&&svg.getAttribute('viewBox')==='0 0 900 660','需要 naiying-stage-1 和 900 × 660 画幅')
 check(/^[a-z][a-z0-9_-]{0,39}$/.test(id||'')&&name?.trim()&&name.length<=32&&/^\d{1,5}\.\d{1,5}(\.\d{1,5})?$/.test(version||''),'检查名称、ID 和版本号')
 check(Number.isInteger(+period)&&+period>=2&&+period<=1800,'周期应为 2 至 1800 帧')
 const all=[svg,...svg.querySelectorAll('*')],ids=new Map(),pieces=[],base=initialSet()
 check(all.length<=12000&&!svg.id,'检查元素数量或根节点 ID')
 const valid=(v,n)=>v.length===n&&v.every(k=>Number.isFinite(k)&&Math.abs(k)<=10000)
 let channels=0
 for(const el of all){
  const tag=el.localName,d=el.dataset
  check(el.namespaceURI===xmlNS&&allowedTags.has(el.tagName)&&(el===svg||tag!=='svg'),'不支持 '+tag)
  if(el.hasAttribute('id')){
   check(/^[A-Za-z_][\w.-]*$/.test(el.id)&&!ids.has(el.id),'非法或重复 ID '+el.id)
   ids.set(el.id,el)
  }
  for(const a of el.attributes){
   if(a.name==='xmlns')continue
   check(stageAttrs.has(a.name)&&!/[\\]|\/\*/.test(a.value),'不支持属性 '+a.name)
   if(a.name==='href'||/url\s*\(/i.test(a.value)){
    const m=(a.name==='href'?/^#([\w.-]+)$/:/^url\(#([\w.-]+)\)$/).exec(a.value)
    const target=ids.get(m?.[1])
    check(target?.closest('defs')&&!target.contains(el)&&target!==el,'仅可引用在前声明的 defs 图案')
    check(a.name!=='href'||tag==='use','请用 use 引用图形')
   }
  }
  if(d.mode!==undefined){
   check(tag==='g'&&Object.hasOwn(controls,d.mode)&&!el.closest('defs'),'检查操纵方式')
   check(valid(nums(d.pivot||''),2)||(!d.keys&&!d.pivot),'检查骨眼坐标')
   const pins=rows(d.pins),count={'single-rod':1,'dual-rod':2,'multi-rod':-1}[d.mode]||0
   check((count===-1?pins.length>=3&&pins.length<=8:pins.length===count)&&pins.every(v=>valid(v,4)), '签数或签头位置错误')
   check(!d.keys||!['fixed','attached','swap'].includes(d.mode),'固定、附着与换片不能自带位移')
   check((d.mode==='swap')===!!d.cuts,'换片需要 data-cuts')
   check(!d.phase||Number.isInteger(+d.phase)&&+d.phase>=0&&+d.phase<+period,'检查相位')
   for(const [src,n] of [[d.keys,4],[d.cuts,2]])if(src){
    const a=rows(src)
    check(a.length>1&&a[0][0]===0&&a.at(-1)[0]===+period&&a.every((v,i)=>valid(v,n)&&Number.isInteger(v[0])&&(!i||v[0]>a[i-1][0])),'关键帧须从 0 递增至周期末')
    check(a[0].slice(1).join()===a.at(-1).slice(1).join(),'首尾姿态须闭合')
    if(n===2)check(a.every(v=>Number.isInteger(v[1])&&el.children[v[1]]?.localName==='g')&&el.children.length<=12,'检查换片编号')
    if(d.mode==='hanging')check(a.every(v=>!v[1]&&!v[2]),'悬挂件只能绕轴旋转')
   }
   channels+=pins.length+(d.keys?2:0)+(d.cuts?el.children.length:0)
  }else check(!d.keys&&!d.pins&&!d.cuts,'活动部件须声明操纵方式')
 }
 check(channels<=96,'活动部件过多')
 const layers=[...svg.children].filter(el=>!['defs','title','desc'].includes(el.localName))
 check(layers.map(el=>el.id).join()===Object.keys(bands).map(k=>'stage-'+k).join(),'请按样板保留七个图层及顺序')
 for(const layer of layers){
  const key=layer.id.slice(6)
  check(layer.localName==='g'&&!layer.hasAttribute('transform')&&!layer.dataset.mode,'请将变换放入景物内部')
  if(layer.dataset.off==='1')base.hidden.push(key)
  for(const el of layer.children){
   const d=el.dataset
   check(el.id&&d.name?.trim()&&d.mode&&kinds.includes(d.kind)&&valid(nums(d.pivot||''),2),'缺少景物标识、名称、类别、操纵方式或骨眼')
   check(!el.hasAttribute('transform')||d.pose,'请将绘图变换放入景物子组')
   const pose=d.pose?nums(d.pose):homePose()
   check(valid(pose,4)&&pose[3]>=.1&&pose[3]<=4,'检查布景位置或比例')
   base.pieces[el.id]={pose,off:d.off==='1'}
   if(d.wide)check(valid(nums(d.wide),3),'检查宽屏站位')
   pieces.push({wide:d.wide?nums(d.wide):[0,0,0],id:el.id,name:d.name,mode:d.mode,layer:key,pivot:nums(d.pivot)})
  }
 }
 check(pieces.length>0&&pieces.length<=256,'景物数应为 1 至 256')
 // Keep imported IDs independent of the actor, stage, controls and other scenes.
 for(const el of all){
  if(el.id)el.id='set-'+el.id
  for(const a of el.attributes){
   if(a.name==='href')a.value='#set-'+a.value.slice(1)
   else if(a.value.startsWith('url(#'))a.value=a.value.replace('url(#','url(#set-')
  }
 }
 return {id,name,version,period:+period,source,svg,base,pieces}
}
function addSet(source,builtin=false){
 const spec=parseSet(source)
 const id=builtin?spec.id:spec.id+'@'+spec.version
 const prev=stages.find(s=>s.spec?.id===spec.id&&s.spec.version===spec.version)
 if(prev){
  if(prev.spec.source!==source)throw Error('已有同版本幕景，请递增 data-version')
  return prev
 }
 const entry={id,name:spec.name+(builtin?'':' v'+spec.version),spec,colors:stages[0].colors}
 if(builtin){
  const i=stages.findIndex(s=>s.id===id)
  if(i===-1)stages.push(entry)
  else stages[i]=entry
 }else stages.push(entry)
 entry.settings=library.layouts[id]??=structuredClone(spec.base)
 return entry
}
library.sets.forEach((src,i)=>addSet(src,i<library.setCount))
let setNow=null,tracks=[],poles=[],bare=false
function placePiece(p,pose){
 const [x,y,a,s]=pose,[u,v]=p.pivot
 return `translate(${x+u} ${y+v}) rotate(${a}) scale(${s}) translate(${-u} ${-v})`
}
function mountSet(entry){
 setNow=entry.spec?entry:null
 tracks=[];poles=[]
 $('overstage').replaceChildren()
 if(!setNow)return false
 const art=document.importNode(entry.spec.svg,true)
 const rear=makeG()
 rear.id='landscape'
 const screen=document.createElementNS(xmlNS,'rect')
 for(const [k,v] of Object.entries({width:1140,height:660,fill:'#ffedc1'}))screen.setAttribute(k,v)
 $('backdrop').replaceChildren(screen,...art.querySelectorAll(':scope > defs'),rear)
 for(const [i,key] of Object.keys(bands).entries()){
  const layer=art.querySelector('#set-stage-'+key)
  if(layer.hasAttribute('data-off'))layer.removeAttribute('opacity')
  ;(i<5?rear:$('overstage')).append(layer)
 }
 const glass=document.createElementNS(xmlNS,'rect')
 glass.id='setTint'
 for(const [k,v] of Object.entries({x:0,y:0,width:1140,height:660,'pointer-events':'none'}))glass.setAttribute(k,v)
 rear.append(glass)
 for(const piece of entry.spec.pieces){
  const node=$('set-'+piece.id)
  node.dataset.piece=piece.id
  for(const part of [node,...node.querySelectorAll('[data-mode]')]){
   const d=part.dataset,keys=rows(d.keys),cuts=rows(d.cuts)
   if(!keys.length&&!cuts.length&&!d.pins)continue
   const wrap=makeG()
   wrap.append(...part.childNodes)
   part.append(wrap)
   const phase=+d.phase||0
   if(keys.length)tracks.push({node:wrap,keys,pivot:nums(d.pivot),phase})
   if(cuts.length)tracks.push({node:wrap,cuts,phase})
   for(const [x,y,tx,ty] of rows(d.pins)){
    const pole=makeG()
    pole.dataset.pole=piece.id
    pole.setAttribute('pointer-events','none')
    pole.innerHTML=`<path d="M${x} ${y}v1400" stroke="#321812" stroke-width="2.7"/><path d="M${x} ${y}v11" stroke="#592318" stroke-width="4"/><circle cx="${x}" cy="${y}" r="2.8" fill="#db9941" stroke="#391d13"/>`
    // A separate rod layer allows a shaft to pass behind scenery and the actor.
    $('landscape').insertBefore(pole,glass)
    poles.push({node:pole,wrap,x,y,tx,ty,piece})
   }
  }
 }
 applySet()
 return true
}
function applySet(wide=false){
 if(!setNow)return
 const {spec,settings:s}=setNow
 for(const p of spec.pieces){
  const node=$('set-'+p.id),v=s.pieces[p.id]
  const [x,y,a]=p.wide
  const offset=wide?'translate('+x+' '+y+') rotate('+a+' '+p.pivot.join(' ')+') ':''
  node.setAttribute('transform',offset+placePiece(p,v.pose))
  node.setAttribute('opacity',v.off?'0':'1')
  node.style.pointerEvents=v.off?'none':''
 }
 for(const key of Object.keys(bands)){
  const node=$('set-stage-'+key)
  node.style.display=s.hidden.includes(key)?'none':''
 }
 $('set-stage-far').setAttribute('opacity',s.distance/100)
 $('setTint').setAttribute('fill',s.tint>0?'#ed681f':'#3281ac')
 $('setTint').setAttribute('opacity',Math.abs(s.tint)*.004)
 for(const r of poles){
  r.node.setAttribute('opacity',s.sticks&&!s.hidden.includes(r.piece.layer)&&!s.pieces[r.piece.id].off?'.72':'0')
 }
}
function coordinatesAt(keys,f){
 const i=keys.findIndex(v=>v[0]>f),a=keys[i-1],b=keys[i]
 const u=smooth((f-a[0])/(b[0]-a[0]))
 return a.slice(1).map((v,k)=>+((b[k+1]-v)*u+v).toFixed(4))
}
function propPoint(r){
 let pt=new DOMPoint(r.x,r.y)
 for(let g=r.wrap;g&&g!==$('scene');g=g.parentNode){
  const t=g.transform.baseVal
  for(let i=t.numberOfItems-1;i>=0;i--)pt=pt.matrixTransform(t.getItem(i).matrix)
 }
 return [pt.x,pt.y]
}
// Precompute the plate transforms and signed angles once per change of layout.
// The same arrays drive scrubbing, SMIL and the two-performer programme.
let setClock=[]
function prepareSet(){
 setClock=[]
 if(!setNow)return
 const {spec:{period},settings}=setNow
 const channels=[]
 for(const r of tracks){
  const phase=f=>(f+r.phase)%period
  if(r.keys){
   const motion=Array.from({length:period},(_,i)=>coordinatesAt(r.keys,phase(i)))
   channels.push({node:r.node,attr:'transform',values:motion.map(([x,y,a])=>`translate(${x} ${y}) rotate(${a} ${r.pivot.join(' ')})`)})
  }else{
   const which=Array.from({length:period},(_,i)=>r.cuts.findLast(k=>k[0]<=phase(i))[1])
   Array.from(r.node.children).forEach((node,i)=>channels.push({node,attr:'opacity',values:which.map(k=>+(i===k))}))
  }
 }
 for(const r of poles){
  const pos=[]
  for(let i=0;i<period;i++){
   for(const c of channels)if(c.attr==='transform'&&c.node.contains(r.wrap))c.node.setAttribute(c.attr,c.values[i])
   pos.push(propPoint(r))
  }
  const angle=pos.map(([x,y])=>Math.atan2(x-r.tx,r.ty-y))
  const values=pos.map(([x,y],i)=>{
   const lag=[.14,.22,.25,.22,.14,.07,-.04].reduce((v,w,j)=>v+w*(angle[(i+period-(j+1)%period)%period]-angle[i]),0)
   const a=angle[i]+Math.max(-.12,Math.min(.12,lag))
   return `translate(${+(x-r.x).toFixed(4)} ${+(y-r.y).toFixed(4)}) rotate(${+(a/rad).toFixed(4)} ${r.x} ${r.y})`
  })
  channels.push({node:r.node,attr:'transform',values})
 }
 setClock=channels
 setClock.forEach(({node},i)=>node.dataset.channel=i)
}
function setFrame(frame,total){
 const {spec:{period},settings}=setNow
 return settings.motion?Math.floor(frame*period*Math.max(1,Math.round(total/period))/total)%period:0
}
function tickSet(time){
 if(setNow){
  const f=setFrame(Math.floor(time*fps+1e-6),frames[act])
  for(const c of setClock)c.node.setAttribute(c.attr,c.values[f])
 }
}
function bakeSet(copy,count,duration,start=0,length=count){
 if(!setNow)return
 for(const el of copy.querySelectorAll('[data-channel]')){
  const {attr,values}=setClock[+el.dataset.channel]
  const vs=[],ts=[]
  for(let i=0;i<count;i++){
   const f=i<start||i>=start+length?0:setFrame(i-start,length)
   const v=values[f]
   if(i&&vs.at(-1)===v)continue
   vs.push(v);ts.push(i?+((i-.01)/count).toFixed(8):0)
  }
  el.setAttribute(attr,vs[0])
  if(vs.length===1)continue
  // Transform lists use paired discrete translate/rotate channels.
  for(const type of attr==='transform'?['translate','rotate']:['']){
   const a=document.createElementNS(xmlNS,type?'animateTransform':'animate')
   const vals=type?vs.map(v=>v.split(type+'(')[1].split(')')[0]):vs
   const attrs={attributeName:attr,dur:duration+'s',repeatCount:'indefinite',calcMode:'discrete',keyTimes:ts.join(';'),values:vals.join(';')}
   if(type)Object.assign(attrs,{type,additive:type==='translate'?'replace':'sum'})
   for(const [k,v] of Object.entries(attrs))a.setAttribute(k,v)
   el.append(a)
  }
 }
}
