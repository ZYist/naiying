const xmlNS='http://www.w3.org/2000/svg'
const required='torso chest belly head jaw eyes farEye lid farLid knot upper fore palm far farHand fist thighL shinL thighR shinR kneeL kneeR footL footR'.split(' ')
// Optional interchangeable leather pieces share the existing pivots.
const optional=['ribbon','laughHead','smileHead','cupL','cupR','nearFist',...joyParts]
const mounted=new Set([...required,...optional])
const allowedTags=new Set(('svg g defs linearGradient radialGradient stop pattern mask clipPath path rect circle ellipse line polyline polygon use title desc').split(' '))
const allowedAttrs=new Set(('id viewBox data-rig data-id data-version data-name data-style d fill fill-opacity fill-rule clip-rule clip-path stroke stroke-width stroke-opacity stroke-linejoin stroke-linecap stroke-dasharray stroke-dashoffset stroke-miterlimit transform x y x1 y1 x2 y2 cx cy r rx ry fx fy points width height opacity mask maskUnits maskContentUnits clipPathUnits patternUnits patternContentUnits patternTransform offset gradientUnits gradientTransform spreadMethod stop-color stop-opacity href').split(' '))
function parseCharacter(source){
 if(source.length>3000000||/<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(source))throw Error('请使用 3 MB 以内的独立 SVG，不能含 DTD 或外部样式')
 const doc=new DOMParser().parseFromString(source,'image/svg+xml')
 const svg=doc.documentElement
 if(svg.localName!=='svg'||doc.querySelector('parsererror'))throw Error('SVG 文件解析失败')
 const {id,name,version,style='plain',rig}=svg.dataset
 if(rig!=='naiying-1')throw Error('需要 data-rig="naiying-1" 的角色 SVG。请下载样板编辑')
 if(!/^[a-z][a-z0-9_-]{0,39}$/.test(id||'')||!name?.trim()||name.length>32||
    !/^\d+\.\d+(\.\d+)?$/.test(version||'')||!['plain','folk'].includes(style))
    throw Error('检查角色 data-id、data-name、data-version 和 data-style')
 const nodes=[svg,...svg.querySelectorAll('*')],ids=new Map(),refs=[]
 if(nodes.length>12000)throw Error('角色部件过多')
 for(const node of nodes){
  if(node.namespaceURI!==xmlNS||!allowedTags.has(node.tagName)||(node!==svg&&node.localName==='svg'))throw Error('角色不支持标签 '+node.nodeName)
  if(node.hasAttribute('id')){
   if(!/^[a-zA-Z_][\w.-]*$/.test(node.id)||ids.has(node.id))throw Error('部件 ID 非法或重复 '+node.id)
   ids.set(node.id,node)
  }
  for(const a of [...node.attributes]){
   if(a.name==='xmlns'||a.name==='xmlns:xlink')continue
   if(!allowedAttrs.has(a.name))throw Error('角色不支持属性 '+a.name)
   if(a.name==='href'||/url\s*\(/i.test(a.value)){
    const key=(a.name==='href'?/^#([\w.-]+)$/:/^url\(#([\w.-]+)\)$/).exec(a.value)?.[1]
    if(!key)throw Error('角色只允许内部引用')
    refs.push([a,key])
   }else if(/[\\]|\/\*/.test(a.value))throw Error('请移除转义或样式注释')
  }
 }
 if(joyParts.some(id=>ids.has(id))&&!joyParts.every(id=>ids.has(id)))
   throw Error('捧腹套件不完整，缺少 '+joyParts.filter(id=>!ids.has(id)).join('、'))
 for(const key of required.concat(optional.filter(id=>ids.has(id)))){
  const g=ids.get(key)
  if(!g||g.localName!=='g'||!g.children.length)throw Error('缺少角色部件 '+key)
  const parent=key==='lid'?'eyes':key==='farLid'?'farEye':null
  if(parent?!ids.get(parent).contains(g):g.parentNode!==svg)throw Error('请检查 '+key+' 的图层位置')
 }
 for(const g of svg.children){
   if(!['defs','title','desc'].includes(g.tagName)&&!mounted.has(g.id))throw Error('未知顶层部件 '+g.id)
 }
 // All decorative IDs stay private to the puppet. Never insert external markup as HTML.
 for(const [a,key] of refs){
   if(!ids.has(key)||mounted.has(key))throw Error('无效的装饰引用 '+key)
   a.value=a.name==='href'?'#art_'+key:'url(#art_'+key+')'
 }
 for(const [key,node] of ids)if(!mounted.has(key))node.id='art_'+key
 return {id,name,version,style,source,svg,hasJoy:joyParts.every(id=>ids.has(id)),extras:new Set(optional.filter(id=>ids.has(id))),key:id+'@'+version}
}
const actors=library.characters.map(parseCharacter)
const actor=()=>actors[skin]
function build(){
 seed=444
 const a=actor()
 $('scene').innerHTML=paper(a.style==='folk')
 setStage($('background').value||defaultStage)
 const g=$('puppet')
 for(const key of ['stroke','stroke-width','stroke-linejoin','stroke-linecap'])if(a.svg.hasAttribute(key))g.setAttribute(key,a.svg.getAttribute(key))
 for(const node of a.svg.children)g.append(document.importNode(node,true))
 $('stage').dataset.actor=a.key
}
function actorMenu(){
 $('skins').replaceChildren()
 actors.forEach((a,i)=>{
  const btn=document.createElement('button')
  const badge=document.createElement('small')
  badge.textContent='v'+a.version
  btn.title=a.key
  const portrait=new Image()
  const face=a.svg.cloneNode(true)
  face.setAttribute('viewBox','342 28 205 179')
  // Use a separate SVG viewport. Internal definition IDs are isolated here.
  portrait.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(face))
  portrait.alt=''
  const label=document.createElement('span')
  label.textContent=a.name
  label.append(badge)
  btn.append(portrait,label)
  btn.onclick=()=>{skin=i;build();sync()}
  $('skins').append(btn)
 })
}
function appendBackdrop({id,name,url}){
 if(!/^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(url))throw Error('无效背景')
 stages.push({id,name,colors:stages[0].colors,draw:()=>`<image x="26" y="33" width="848" height="551" preserveAspectRatio="xMidYMid slice" href="${url}"/>`})
}
library.backgrounds.forEach(appendBackdrop)
async function importBackdrop(file){
 if(file.size>20*1024*1024)throw Error('请使用 20 MB 以内的图片')
 if(file.type==='image/svg+xml'||/\.svg$/i.test(file.name)){
  const src=await file.text()
  if(/<svg\b[^>]*\bdata-stage\s*=/.test(src)){
   loadSetFile(src)
   return
  }
 }
 const img=new Image(),src=URL.createObjectURL(file)
 try{
  img.src=src
  await img.decode()
  const canvas=document.createElement('canvas')
  canvas.width=1696;canvas.height=1102
  const k=Math.max(canvas.width/img.naturalWidth,canvas.height/img.naturalHeight)
  const w=img.naturalWidth*k,h=img.naturalHeight*k
  canvas.getContext('2d').drawImage(img,(canvas.width-w)/2,(canvas.height-h)/2,w,h)
  const item={id:'local-'+(library.backgrounds.length+1),name:file.name.replace(/\.[^.]+$/,'').slice(0,32)||'本地背景',url:canvas.toDataURL('image/png')}
  appendBackdrop(item)
  library.backgrounds.push(item)
  addStageChoice(stages.at(-1))
  chooseStage(item.id)
  stageThumbnail($('choices').lastElementChild)
  sync()
 }finally{URL.revokeObjectURL(src)}
}
function importCharacter(source){
 const a=parseCharacter(source)
 const match=actors.findIndex(x=>x.key===a.key)
 if(match>=0&&actors[match].source!==source)throw Error(a.key+' 已存在，请更改 data-id 或递增版本号')
 if(match<0){
  actors.push(a)
  library.characters.push(source)
  actorMenu()
 }
 skin=match<0?actors.length-1:match
 build();sync()
}
function assetControls(){
 for(const [input,fn] of [['roleFile',async file=>importCharacter(await file.text())],['bgFile',importBackdrop]]){
   $(input).onchange=async e=>{
    const file=e.target.files[0]
    if(!file)return
    try{
     await fn(file)
     $('message').textContent='已载入 '+file.name+'。保存工坊可保留导入素材。'
    }catch(err){$('message').textContent='导入失败 · '+err.message}
    e.target.value=''
   }
 }
 $('assetOut').onclick=()=>download(actor().id+'-v'+actor().version+'.svg',actor().source)
 $('sample').onclick=()=>download('template-1.0.svg',library.sample)
 $('project').onclick=()=>{
  const clone=blank.cloneNode(true)
  const state={...library,preset:instruction()}
  clone.querySelector('#library').textContent=JSON.stringify(state).replaceAll('<','\\u003c')
  download('奶影工坊-v'+library.studioVersion+'.html','<!doctype html>\n'+clone.outerHTML,'text/html')
 }
}
