// Read the studio's SMIL subset into an inert XML tree. Imported nodes are
// never mounted in the page. Only static snapshots reach the image decoder.
function gifSource(source){
 const fail=message=>{throw Error(message)}
 if(source.length>12*1024*1024||/<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(source))fail('请使用 12 MB 以内、不含外部声明的独立 SVG')
 const doc=new DOMParser().parseFromString(source,'image/svg+xml'),svg=doc.documentElement
 if(doc.querySelector('parsererror')||svg.localName!=='svg')fail('无法读取 SVG，请检查文件格式')
 const tags=new Set([...allowedTags,'text','tspan','filter','feDropShadow','feGaussianBlur','image','animate','animateTransform'])
 const nodes=[svg,...svg.querySelectorAll('*')]
 if(nodes.length>40000)fail('图形过于复杂，请缩短片段')
 const get=(el,k)=>el.getAttribute(k)
 for(const el of nodes){
  if(el.namespaceURI!==xmlNS||!tags.has(el.tagName))fail('不支持的 SVG 元素 · '+el.tagName)
  for(const a of el.attributes){
   const v=a.value
   if(/^on/i.test(a.localName)||a.localName==='base'||/[\\]|\/\*/.test(v))fail('不支持事件、外部资源或样式转义')
   if(a.localName==='style'&&!/^\s*(display:\s*(none|inline)\s*;?)?\s*$/.test(v))fail('仅支持 SVG 属性和简单显隐样式')
   if(a.localName==='href'&&!(el.tagName==='use'&&/^#[\w.-]+$/.test(v))&&
      !(el.tagName==='image'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v)))fail('仅支持 SVG 内部引用及内嵌位图')
   if(/url\s*\(/i.test(v)&&!/^url\(#[\w.-]+\)$/.test(v))fail('请移除外链')
  }
 }
 const numbers=v=>v.trim().split(/[ ,\s]+/).map(Number)
 const box=get(svg,'viewBox')?numbers(get(svg,'viewBox')):[0,0,parseFloat(get(svg,'width')),parseFloat(get(svg,'height'))]
 if(box.length!==4||!box.every(Number.isFinite)||box[2]<=0||box[3]<=0)fail('SVG 需要有效的 viewBox 或宽高')
 const tracks=[],bases=new Map()
 let duration=0
 for(const a of svg.querySelectorAll('animate,animateTransform')){
  const el=a.parentNode,attr=get(a,'attributeName'),type=get(a,'type'),mode=get(a,'calcMode')||'linear'
  const transform=a.tagName==='animateTransform'
  if(transform?attr!=='transform'||!['translate','rotate','scale','skewX','skewY'].includes(type):
    !/^(opacity|fill-opacity|stroke-opacity|stroke-width|stdDeviation|points|x|y|[xy][12]|c[xy]|r[xy]?|width|height|fill|stroke)$/.test(attr))
   fail('暂不支持动画属性 · '+attr)
  if(!['linear','discrete'].includes(mode)||a.hasAttribute('end')||a.hasAttribute('repeatDur')||get(a,'accumulate')==='sum'||
    !/^(0+(\.0+)?(ms|s)?)?$/.test(get(a,'begin')||''))fail('仅支持从零开始的线性或逐帧动画')
  const time=/^([0-9]*\.?[0-9]+)(ms|s)?$/.exec(get(a,'dur')||'')
  const seconds=time&&+time[1]/(time[2]==='ms'?1000:1)
  if(!seconds||seconds>3600)fail('请设置有效的动画时长 dur')
  const repeat=get(a,'repeatCount')||'1',loops=repeat==='indefinite'?Infinity:Number(repeat)
  if(!(loops>0))fail('动画重复次数无效')
  duration=Math.max(duration,seconds)
  const values=get(a,'values')?.replace(/;\s*$/,'').split(';').map(v=>v.trim())||[get(a,'from'),get(a,'to')]
  if(!values.every(Boolean))fail('请使用 values 或 from / to 声明动画')
  const times=get(a,'keyTimes')?.split(';').map(Number)||
   values.map((_,i)=>i/(mode==='discrete'?values.length:Math.max(values.length-1,1)))
  if(times.length!==values.length||times[0]!==0||!times.every((v,i)=>v>=0&&v<=1&&(!i||v>=times[i-1])))fail('动画关键帧与时间不匹配')
  const color=attr==='fill'||attr==='stroke'
  let vectors
  if(mode==='linear'&&values.length>1){
   vectors=values.map(v=>{
    if(!color)return numbers(v)
    if(!/^#([a-f\d]{3}|[a-f\d]{6})$/i.test(v))fail('颜色渐变请使用十六进制色值')
    return v.slice(1).match(v.length===4?/./g:/../g).map(c=>parseInt(c.length===1?c+c:c,16))
   })
   if(!vectors.every(v=>v.length===vectors[0].length&&v.every(Number.isFinite)))fail('线性动画需要同维数值')
  }
  if(!bases.has(el))bases.set(el,new Map())
  bases.get(el).set(attr,get(el,attr))
  const sum=get(a,'additive')==='sum',freeze=get(a,'fill')==='freeze'
  tracks.push(t=>{
   const ended=t>=seconds*loops
   if(ended&&!freeze)return
   const f=ended?1:t/seconds%1
   let i=0,hi=times.length
   while(i+1<hi){const m=(i+hi)>>1;if(times[m]<=f)i=m;else hi=m}
   let value=values[i]
   if(vectors&&i<times.length-1){
    const k=(f-times[i])/(times[i+1]-times[i])
    const v=vectors[i].map((x,j)=>x+k*(vectors[i+1][j]-x))
    value=color?'rgb('+v.map(Math.round).join(',')+')':v.join(' ')
   }
   if(transform)value=(sum?(get(el,attr)||'')+' ':'')+type+'('+value+')'
   el.setAttribute(attr,value)
  })
  a.remove()
 }
 if(!duration)fail('没有找到动态 SVG。请在工坊点「导出动态 SVG」，或直接选当前动作')
 const scene=svg.querySelector('#scene'),puppet=scene?.querySelector('#puppet')
 const solo=!!(svg.id==='stage'&&puppet&&puppet.parentNode===scene&&puppet.style.display!=='none')
 function snapshot(t,o){
  for(const [el,attrs] of bases)for(const [name,v] of attrs)v==null?el.removeAttribute(name):el.setAttribute(name,v)
  for(const draw of tracks)draw(t)
  const sticker=o.mode==='sticker'
  const [x,y,w,h]=box
  const span=Math.min(w,h)/o.zoom
  const view=o.mode==='full'?box:[x+(w-span)*o.pan,y+(h-span)/2,span,span]
  svg.setAttribute('viewBox',view.join(' '))
  svg.setAttribute('width',o.width);svg.setAttribute('height',o.height)
  if(sticker){
   // Isolate the puppet without changing the original stage or its style.
   const copy=document.createElementNS(xmlNS,'svg')
   for(const key of ['width','height','viewBox'])copy.setAttribute(key,get(svg,key))
   for(const node of scene.children)if(node.tagName==='defs'||node===puppet)copy.append(node.cloneNode(true))
   copy.querySelector('#puppet').removeAttribute('filter')
   return xmlText(copy)
  }
  return xmlText(svg)
 }
 return {duration,box,solo,snapshot}
}
