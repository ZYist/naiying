// A score specifies the operator's marks. The artwork supplies all pivots,
// hand shapes, hinge radii and rod exits. A replacement never supplies code.
const holdKinds={
 fold:{title:'折扇',scene:'garden',hands:['pinch'],joint:'fold',line:'拈扇开屏'},
 serve:{title:'茶杯',scene:'study',hands:['support'],joint:'pivot',line:'端茶轻啜'},
 thrust:{title:'长枪',scene:'pass',hands:['wrap','cradle'],joint:'pivot',line:'架枪出锋'},
 pass:{title:'绣球',scene:'pond',hands:['scoop'],joint:'pivot',line:'飞球传喜'}
}
function parseGripAsset(source){
 const check=(ok,msg)=>rodAssert(ok,'持具 · '+msg)
 check(source.length<160000&&!/<!|<\?xml-stylesheet/i.test(source),'仅支持 160 KB 以内的独立皮片')
 const svg=new DOMParser().parseFromString(source,'image/svg+xml').documentElement
 const tags='svg title g path ellipse rect circle line polygon polyline'.split(' ')
 const fields='xmlns viewBox data-prop data-id data-name data-hand data-action data-grip data-second data-second-wrist data-second-hand data-wrist data-pins data-joint data-mode data-spread data-mass data-lip data-tip'.split(' ')
 const draw='d x y x1 y1 x2 y2 rx ry width height r cx cy points transform fill stroke stroke-width stroke-linecap stroke-linejoin fill-rule fill-opacity stroke-opacity stroke-dasharray data-rib data-eye'.split(' ')
 const nodes=[svg,...svg.querySelectorAll('*')]
 check(nodes.length<1400&&svg.localName==='svg','绘图格式或数量错误')
 for(const n of nodes){
  check(n.namespaceURI===xmlNS&&tags.includes(n.tagName)&&(n===svg||n.tagName!=='svg'),'只允许静态矢量图形')
  for(const {name,value} of n.attributes){
   if(n===svg&&name==='xmlns'&&value===xmlNS)continue
   check((n===svg?fields:draw).includes(name)&&!/[\\/]|url\s*\(/i.test(value),'不支持属性 '+name)
   if(name==='fill'||name==='stroke')check(/^(none|#[0-9a-f]{3,8})$/i.test(value),'请使用纯色皮片')
  }
 }
 const d=svg.dataset,def=Object.hasOwn(holdKinds,d.action)?holdKinds[d.action]:null
 check(d.prop==='naiying-prop-3'&&def&&/^[a-z][a-z0-9_-]{0,32}$/.test(d.id||'')&&d.name?.trim()&&d.name.length<21,'需要第三版道具标记、动作、标识和名称')
 const p=readHandProp(d.id,source)
 check(p.joint===def.joint&&p.holds.length===def.hands.length&&d.hand&&p.holds.every((h,i)=>h.hand===def.hands[i]&&Math.hypot(...h.wrist)<=32),'请匹配动作、接法、握位与手型')
 check(!!p.second===!!d.secondHand&&!!p.second===!!d.secondWrist,'副手声明不完整')
 const local=key=>{
  const v=nums(d[key]||''),[x,y,w,h]=nums(svg.getAttribute('viewBox'))
  check(v.length===2&&v.every(Number.isFinite)&&v[0]>=x&&v[0]<=x+w&&v[1]>=y&&v[1]<=y+h,key+' 坐标错误')
  return v
 }
 const ribs=[...svg.querySelectorAll('[data-rib]')]
 if(d.action==='fold'){
  check(ribs.length>=3&&ribs.length<=18&&ribs.every((n,i)=>n.parentNode===svg&&n.localName==='g'&&!n.hasAttribute('transform')&&n.dataset.rib===String(i)),'扇骨须按 0 起连续编号')
  check(+d.spread>=55&&+d.spread<=110&&p.socket[1]===0&&p.socket[0]>0&&p.guide[1]===0&&p.guide[0]>p.socket[0]+20,'检查扇轴、签位及开角')
  p.spread=+d.spread;p.ribs=ribs.length
 }else check(!ribs.length&&d.spread===undefined,'多余的扇骨声明')
 if(d.action==='serve'){
  p.lip=local('lip')
  check(p.lip[0]<0&&p.lip[1]<0&&p.socket[0]>0,'杯签和就唇点须分居左右')
 }
 check((d.action==='serve')===(d.lip!==undefined)&&(d.action==='pass')===(d.mass!==undefined),'动作与接触点不符')
 if(d.action==='thrust')check(p.tip&&p.socket[0]>0&&p.socket[0]<p.second[0]&&p.tip[0]>p.second[0],'枪签应在双握位之间')
 if(d.action==='pass'){
  p.mass=local('mass')
  check(p.mass[0]===0&&p.socket[0]===0&&p.mass[1]<-10&&p.mass[1]-p.socket[1]>=20,'球心应在吊耳下方、托掌上方')
 }
 return Object.assign(p,{action:d.action,name:d.name,def,source})
}
function minusPoint(a,b){return [a[0]-b[0],a[1]-b[1]]}
function gripFrame(pose,hold,flip=1){
 const at=rodPoint(pose,...hold.at),angle=pose[2]
 const wrist=rodPoint([...at,angle],flip*hold.wrist[0],hold.wrist[1])
 return {at,angle,wrist,flip,hand:hold.hand,near:hold.near}
}
// Fixed-length stock and moving leaf meet at the same hinge. The second
// pole is on the last leaf. Intermediate ribs divide the opening evenly.
function solveHeldProp(p,c){
 const check=(v,msg)=>rodAssert(v,p.name+' · '+msg)
 let pose,spread=0
 if(p.joint==='fold'){
  pose=solveRodPlate(p,c.head,p.pin,c.wrist)
  check(c.guide&&Math.abs(rodGap(pose,c.guide)-p.guide[0])<.001,'活动扇骨半径改变')
  const a=Math.atan2(c.guide[1]-pose[1],c.guide[0]-pose[0])-pose[2]*rad
  spread=Math.atan2(Math.sin(a),Math.cos(a))/rad
  check(spread>=-.001&&spread<=p.spread+.001,'扇骨超出开角')
 }else if(c.rest){
  check(p.action==='serve'&&!c.wrist,'杯足支点冲突')
  pose=solveRodPlate(p,c.head,p.grip,c.rest)
 }else if(c.mass){
  check(p.action==='pass'&&!c.wrist,'吊球支点冲突')
  pose=solveRodPlate(p,c.head,p.mass,c.mass)
 }else{
  const shape=c.flip===-1?{...p,pin:[-p.pin[0],p.pin[1]]}:p
  pose=plateFromControls(shape,c)
 }
 const grips=p.holds.map(h=>gripFrame(pose,h,c.flip))
 check(!c.wrist||rodGap(grips[0].wrist,c.wrist)<.001,'持具腕钉错位')
 return {pose,spread,grips,heads:[c.head,...(c.guide?[c.guide]:[])]}
}
// Hand plates are drawn in grip coordinates. Draw heel and thumb on
// opposite sides of the object. The wrist rivet survives a hand swap.
const palmCuts={
 pinch:['M-16 -4Q-14 -17 -5 -14L10 -11Q18 -7 11 4L-5 10Q-13 11 -16 -4Z',
 'M-12 -6Q-15 3 -7 6L3 6Q10 4 6 0L0 -1L14 -3Q19 -8 12 -10L-2 -8L-8 -11','M-7 1L1 1M-6 -4L5 -6'],
 support:['M-26 9Q-39 -5 -33 -19Q-31 -26 -26 -19L-20 -5L14 -5Q23 0 14 7L-9 11Z',
 'M-25 8L-32 -3Q-36 -12 -28 -17L-23 -17Q-17 -15 -21 -9L-25 -6L-12 -3L10 -3Q22 -2 17 4Q16 8 4 8L-12 11Z','M-21 1L13 1M-18 6L8 5'],
 wrap:['M-15 14Q-23 -11 -10 -12H11Q19 -10 16 3L9 18Q-2 25 -15 14Z',
 'M-14 6V-7Q-12 -13 -7 -8Q-4 -15 1 -9Q5 -14 8 -8Q15 -12 15 -4L13 6Q11 14 1 15L-8 14Z','M-7 -7V3M1 -9V1M8 -7V3M-13 10Q-1 -5 10 5L3 8'],
 cradle:['M-17 -3Q-24 -15 -16 -17L-7 -6L17 -9Q24 -8 19 5Q9 18 -3 19Z',
 'M-17 -2Q-24 -10 -18 -13Q-14 -16 -8 -4L-3 1L13 1Q23 -1 23 5L13 11L-2 17Q-13 12 -17 -2Z','M-8 6L17 5M-3 11L10 9'],
 scoop:['M-23 15Q-34 12 -35 -9Q-32 -23 -27 -20L-19 -9L12 -6Q28 -15 28 -7Q24 14 3 15Z',
 'M-24 14Q-34 3 -32 -10Q-33 -17 -27 -17Q-23 -17 -21 -11L-15 -3Q1 3 18 -6Q27 -12 28 -6Q30 -1 19 6L5 13Q-9 17 -24 14Z','M-16 3Q3 8 22 -4M-12 10Q6 11 18 3']
}
function mountGrip(kit,back,front,id,hold,track,folk){
 const ink=folk?'#592b19':'#170f09',gold=folk?'#ffd164':'#c68441'
 const {element,group,movePart}=kit,[heel,fingers,cuts]=palmCuts[hold.hand]
 for(const [i,l] of [back,front].entries()){
  const g=group(l,{id:id+(i?'-front':'-back'),'data-hand':hold.hand,stroke:'#29150d',fill:ink,'stroke-linejoin':'round','stroke-width':1.8})
  movePart(g,track.map(q=>[...q.at,q.angle,1,q.flip,0,+q.closed]))
  const [x,y]=hold.wrist
  if(!i)element(g,'path',{d:'M'+x+' '+y+'L0 0',stroke:ink,'stroke-width':13,'stroke-linecap':'round'})
  element(g,'path',{d:i?fingers:heel})
  if(i)element(g,'path',{d:cuts,stroke:gold,fill:'none','stroke-width':1.45,'stroke-linecap':'round'})
  element(g,'circle',{cx:x,cy:y,r:i?4.5:7.5,fill:i?'#e7a442':ink})
  if(i)element(g,'circle',{cx:x,cy:y,r:1.65,fill:'#492310',stroke:'none'})
 }
}
