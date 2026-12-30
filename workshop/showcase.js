// Each cue is [start frame, clip id, optional first frame]. A rest pose
// fills gaps between actions. The two performers share one 30 fps clock.
const programme=[
 ['garden','捧腹开场',147, [[0,'laugh',21]], [[0,'laugh',32]]],
 ['temple','各有步法',270, [[0,'scholar'],[180,'willow']], [[0,'maiden'],[138,'warrior'],[243,'blink']]],
 ['study','书斋逗趣',300, [[0,'elder'],[198,'talk']], [[0,'sleeves'],[90,'giggle'],[207,'nod'],[267,'blink']]],
 ['pond','荷畔翻身',306, [[0,'walk'],[148,'jump'],[224,'somersault']], [[0,'run'],[102,'squat'],[177,'pivot'],[264,'startle']]],
 ['pass','关前过招',306, [[0,'pose'],[72,'punch'],[148,'kick'],[216,'turn']], [[0,'idle'],[73,'dodge'],[162,'hit'],[207,'fall']]],
 ['silk','笑翻谢幕',279, [[0,'clap'],[90,'wave'],[186,'salute']], [[0,'wave'],[78,'rofl'],[195,'salute']]]
]
const showLength=programme.reduce((n,c)=>n+c[2],0)
const seconds=showLength/fps

function makeShow(composer=composeShow){
 const state={skin,act,t,mods,scene:$('background').value,split:$('split').checked,drag:$('drag').checked}
 try{
  mods=Array(7).fill(0)
  $('split').checked=false
  $('drag').checked=true
  return composer()
 }finally{
  skin=state.skin;act=state.act;t=state.t;mods=state.mods
  $('split').checked=state.split;$('drag').checked=state.drag
  $('background').value=state.scene
  build();draw()
 }
}

function filmKit(seconds){
 const root=document.createElementNS(xmlNS,'svg')
 const W=1140,sx=W/900
 function element(parent,type,attrs={},text){
  const el=document.createElementNS(xmlNS,type)
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
  if(text!=null)el.textContent=text
  parent.append(el)
  return el
 }
 function group(parent,attrs){return element(parent,'g',attrs)}
 // Put every channel on identical explicit boundaries. Implicit SMIL timing
 // can disagree with rounded keyTimes by one sample on a direction change.
 function animate(node,attr,values,type=null){
  const keys=[]
  values.forEach((v,i)=>{if(!i||v!==values[i-1])keys.push(i)})
  if(!type)node.setAttribute(attr,values[0])
  if(!type&&keys.length===1)return
  const params={attributeName:attr,calcMode:'discrete',dur:seconds+'s',repeatCount:'indefinite'}
  params.values=keys.map(i=>values[i]).join(';')
  if(keys.length>1)params.keyTimes=keys.map(i=>i?String(+((i-.045)/values.length).toFixed(4)).slice(1):0).join(';')
  if(type)Object.assign(params,{type,additive:type==='translate'?'replace':'sum'})
  element(node,type?'animateTransform':'animate',params)
 }
 function prefixIds(node,prefix){
  const all=[node,...node.querySelectorAll('*')]
  const ids=new Set(all.map(n=>n.id).filter(Boolean))
  for(const child of all){
   if(child.id)child.id=prefix+child.id
   for(const a of [...child.attributes]){
    if(a.name==='href'&&ids.has(a.value.slice(1)))a.value='#'+prefix+a.value.slice(1)
    else if(a.value.includes('url(#'))a.value=a.value.replace(/url\(#([\w.-]+)\)/g,
      (match,id)=>ids.has(id)?'url(#'+prefix+id+')':match)
   }
  }
 }
 function period(index){
  return programme.flatMap((c,j)=>Array(c[2]).fill(j===index?1:0))
 }
 function timeline(cues,n){
  const results=[]
  let index=-1
  for(let i=0;i<n;i++){
   if(cues[index+1]?.[0]===i)index++
   const [start,id,skip=0]=cues[index]||[0,'blink']
   act=clips.findIndex(c=>c[1]===id)
   const f=index<0?0:i-start+skip
   results.push(pose(Math.min(f,frames[act]-1)/fps))
  }
  return results
 }
 function movePart(part,seq){
  const num=x=>+x.toFixed(3)
  part.setAttribute('transform',transform(...seq[0]))
  animate(part,'transform',seq.map(v=>num(v[0])+' '+num(v[1])),'translate')
  animate(part,'transform',seq.map(v=>num(v[2])),'rotate')
  animate(part,'transform',seq.map(v=>v[4]+' '+v[3]),'scale')
  if(seq[0][6]!=null)animate(part,'opacity',seq.map(v=>num(v[6])))
 }
 return {root,W,sx,element,group,animate,prefixIds,movePart,period,timeline}
}

function composeShow(){
 const {root,W,sx,element,group,animate,prefixIds,movePart,period,timeline}=filmKit(seconds)
 // Both actors are drawn from the same assets and joint solver as the editor.
 root.setAttribute('viewBox','0 0 '+W+' 660')
 root.setAttribute('width',W);root.setAttribute('height',660)
 root.setAttribute('role','img')
 root.setAttribute('data-studio-version',library.studioVersion)
 element(root,'title',{},'奶影与奶花 · 笑满影窗')
 element(root,'desc',{},'奶影和奶花捧腹开场，走台步、抖双袖、过招翻身，最后笑倒谢幕。六景三十个动作，静音循环。')
 $('background').value='garden'
 skin=0;build()
 const defs=$('scene').firstElementChild.cloneNode(true)
 root.append(defs)
 const scenery=group(root,{transform:'scale('+sx+' 1)'})
 const foreground=makeG()
 foreground.setAttribute('transform','scale('+sx+' 1)')
 let start=0
 programme.forEach(([id],j)=>{
  setStage(id)
  if(setNow){applySet(true);prepareSet()}
  const stage=$('backdrop').cloneNode(true)
  if(setNow){
   const front=$('overstage').cloneNode(true)
   front.removeAttribute('style')
   // Translate the garden's side pieces into a wider opening, without stretching the leather.
   for(const layer of [stage,front])layer.setAttribute('transform','scale('+(1/sx)+' 1)')
   const both=makeG()
   both.append(stage,front)
   bakeSet(both,showLength,seconds,start,programme[j][2])
   prefixIds(both,'scene'+j+'-')
   animate(front,'opacity',period(j))
   foreground.append(front)
  }else prefixIds(stage,'scene'+j+'-')
  start+=programme[j][2]
  animate(stage,'opacity',period(j))
  scenery.append(stage)
 })
 scenery.append($('glow').cloneNode())
 const rods=group(root),cast=group(root)
 for(const [k,id] of ['naiying','naihua'].entries()){
  skin=actors.findIndex(a=>a.id===id)
  if(skin<0)throw Error('展演需要内置角色 '+id)
  build()
  const timelineData=programme.flatMap(c=>timeline(c[3+k],c[2]))
  const layer=group(cast,{'data-actor':actor().key})
  const caneLayer=group(rods)
  const puppet=$('puppet').cloneNode(true)
  const canes=$('canes').cloneNode(true)
  canes.removeAttribute('style')
  const shadow=$('pool').cloneNode()
  shadow.removeAttribute('style');puppet.removeAttribute('style')
  layer.append(shadow,puppet)
  caneLayer.append(canes)
  for(const wrap of [layer,caneLayer]){
   const mount=group(wrap,{transform:'scale('+(k?1:-1)+' 1) translate(-450 0)'})
   while(wrap.firstChild!==mount)mount.append(wrap.firstChild)
   const spacing={garden:175,temple:245,study:192,pond:278,pass:140,silk:184}
   const offsets=programme.flatMap(c=>Array(c[2]).fill((570+(k?1:-1)*spacing[c[0]])+' 0'))
   wrap.setAttribute('transform','translate('+offsets[0]+')')
   animate(wrap,'transform',offsets,'translate')
  }
  for(const key of Object.keys(timelineData[0])){
   const part=key==='pool'?shadow:(key.startsWith('stick')?canes:puppet).querySelector('#'+key)
   movePart(part,timelineData.map(m=>m[key]))
  }
  prefixIds(caneLayer,'rods'+k+'-')
  // Scope the two copies independently, including masks and paint servers.
  prefixIds(layer,id+'-')
  layer.id=id
 }
 root.append(foreground)
 const frame=group(root,{transform:'scale('+sx+' 1)'})
 frame.append($('frame').cloneNode(true))
 const plaque=group(root,{fill:'#ffdda3','font-family':'Noto Serif CJK SC, Songti SC, SimSun, serif','text-anchor':'middle','font-weight':600})
 element(plaque,'rect',{x:102,y:595,width:936,height:59,rx:6,fill:'#351816',stroke:'#b77843','stroke-width':2})
 for(const [x,name] of [[230,'奶影'],[910,'奶花']]){
  element(plaque,'text',{x,y:634,'font-size':28,'letter-spacing':6},name)
 }
 for(const x of [335,805]){
  element(plaque,'path',{d:'M'+x+' 607v35',stroke:'#b77843'})
  element(plaque,'path',{d:'M'+x+' 617l7 7-7 7-7-7Z',fill:'#ecaa53'})
 }
 programme.forEach(([id,name],i)=>{
  const label=group(plaque)
  animate(label,'opacity',period(i))
  element(label,'text',{x:570,y:634,'font-size':28,'letter-spacing':3},'第'+'一二三四五六'[i]+'折　'+name)
 })
 const texture=$('scene').lastElementChild.cloneNode(true)
 texture.setAttribute('width',W)
 root.append(texture)
 // Brief lamp dip on a scenery change. Frame zero stays legible in still viewers.
 const dim=element(root,'rect',{x:34,y:36,width:1072,height:541,fill:'#3c190c'})
 animate(dim,'opacity',programme.flatMap((c,j)=>Array.from({length:c[2]},(_,i)=>{
  const d=Math.min(c[2]-1-i,j===0?99:i)
  return d<4?[.55,.32,.14,.04][d]:0
 })))
 prefixIds(root,'theatre-')
 return root
}

function showControls(){
 const modal=$('theatre')
 let movie,wasRunning,raf
 const starts=programme.map((_,i)=>programme.slice(0,i).reduce((n,c)=>n+c[2],0))
 $('showLength').textContent=seconds.toFixed(1)+' 秒'
 $('seekShow').max=showLength-1
 function refresh(){
  const f=Math.floor(movie.getCurrentTime()*fps)%showLength
  $('seekShow').value=f
  $('showClock').textContent=(f/fps).toFixed(1)+' s'
  $('showToggle').textContent=movie.animationsPaused()?'播放':'暂停'
  Array.from($('chapters').children).forEach((btn,i)=>{
   const now=f>=starts[i]&&f<(starts[i+1]??showLength)
   btn.classList.toggle('active',now)
   btn.setAttribute('aria-pressed',now)
  })
  raf=requestAnimationFrame(refresh)
 }
 programme.forEach(([,title],i)=>{
  const button=document.createElement('button')
  button.textContent=title
  button.onclick=()=>{movie.setCurrentTime((starts[i]+4)/fps);movie.unpauseAnimations()}
  $('chapters').append(button)
 })
 $('openShow').onclick=()=>{
  wasRunning=run
  pause(true)
  try{
   if(movie)movie.remove()
   movie=makeShow()
   $('screening').append(movie)
   modal.showModal()
   movie.setCurrentTime(0)
   movie.unpauseAnimations()
   refresh()
  }catch(e){
   pause(!wasRunning)
   $('message').textContent='展演加载失败 · '+e.message
  }
 }
 $('dismiss').onclick=()=>modal.close()
 modal.onclose=()=>{
  cancelAnimationFrame(raf)
  movie.pauseAnimations()
  pause(!wasRunning)
 }
 $('showToggle').onclick=()=>{
  if(movie.animationsPaused())movie.unpauseAnimations()
  else movie.pauseAnimations()
 }
 $('seekShow').oninput=e=>{movie.pauseAnimations();movie.setCurrentTime(e.target.value/fps)}
 $('showGif').onclick=()=>{
  const resume=!movie.animationsPaused()
  movie.pauseAnimations()
  openGif(xmlText(movie),'笑满影窗',()=>{if(resume)movie.unpauseAnimations()},movie.getCurrentTime()%seconds)
 }
 $('saveShow').onclick=()=>download('笑满影窗.svg',new XMLSerializer().serializeToString(movie))
}
showControls()
