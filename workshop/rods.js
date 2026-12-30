// Shared by scenery, actor and hand-prop rigs. Pins are material coordinates,
// never camera pixels. Inertia is permitted on the free end only.
const bodyRodPins=['knot','farHand','palm']
function validRodPins(mode,pins){
 const n={'single-rod':1,'dual-rod':2,'multi-rod':-1}[mode]??0
 return (n===-1?pins.length>=3&&pins.length<=8:pins.length===n)&&
  pins.every((v,i)=>v.length===4&&v.every(x=>Number.isFinite(x)&&Math.abs(x)<=10000)&&
   pins.slice(0,i).every(q=>Math.hypot(q[0]-v[0],q[1]-v[1])>.001))
}
function rodAngle(head,target,past,gain){
 const aim=([x,y])=>Math.atan2(x-target[0],target[1]-y)
 const r=aim(head),weights=[.12,.19,.24,.23,.16,.09,.04,-.01,-.035,-.025]
 let lag=0
 past.forEach((v,i)=>{lag+=weights[i]*(aim(v)-r)})
 const angle=(r+Math.max(-.135,Math.min(.135,lag*gain)))/rad
 if(!Number.isFinite(angle))throw Error('签头或签尾坐标无效')
 return angle
}
function rodPoint([x,y,r],u,v=0){
 return [x+u*Math.cos(r*rad)-v*Math.sin(r*rad),y+u*Math.sin(r*rad)+v*Math.cos(r*rad)]
}
const rodGap=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
function rodAssert(ok,msg){if(!ok)throw Error('操签 · '+msg)}

// Trusted built-in hand props only. Check both the declared attachment and
// the matching physical eyelet drawn on the plate in the same coordinate system.
function readHandProp(id,source){
 const doc=new DOMParser().parseFromString(source,'image/svg+xml'),svg=doc.documentElement
 const d=svg.dataset
 const check=(ok,msg)=>rodAssert(ok,id+' · '+msg)
 check(!doc.querySelector('parsererror')&&svg.localName==='svg'&&svg.namespaceURI===xmlNS&&
  d.prop==='naiying-prop-1'&&d.id===id&&!svg.hasAttribute('transform'),'皮片格式错误')
 const box=nums(svg.getAttribute('viewBox')||''),pins=rows(d.pins)
 check(box.length===4&&box.every(Number.isFinite)&&box[2]>0&&box[3]>0,'画幅错误')
 check(d.mode==='single-rod'&&validRodPins(d.mode,pins),'独立兵器须有一根有效签')
 const [x,y,tx,ty]=pins[0],socket=[x,y]
 const inside=([u,v],r=0)=>u-r>=box[0]&&v-r>=box[1]&&u+r<=box[0]+box[2]&&v+r<=box[1]+box[3]
 const pair=name=>{
  const p=nums(d[name]||'')
  check(p.length===2&&p.every(Number.isFinite),name+' 坐标错误')
  return p
 }
 const eye=(name,p)=>{
  const matches=svg.querySelectorAll('[data-eye="'+name+'"]'),el=matches[0]
  check(matches.length===1&&el.localName==='circle'&&el.parentElement===svg&&!el.hasAttribute('transform')
   &&+el.getAttribute('r')>0&&inside(p,+el.getAttribute('r'))&&el.hasAttribute('cx')&&el.hasAttribute('cy')
   &&rodGap(p,[+el.getAttribute('cx'),+el.getAttribute('cy')])<.001,'签头与铆眼不符')
 }
 eye('pole',socket)
 const grip=pair('grip'),pin=pair('wrist')
 const second=d.second===undefined?null:pair('second')
 const tip=d.tip===undefined?null:pair('tip')
 check(ty>=580&&grip[0]===0&&grip[1]===0&&inside(grip)&&Math.hypot(...pin)>0,'检查握位与签尾方向')
 if(second)check(second[0]>=36&&second[1]===0&&inside(second),'副握位错误')
 if(tip)check(tip[0]>0&&tip[1]===0&&inside(tip),'尖端错误')
 const grips=second?[grip,second]:[grip]
 check(grips.every(p=>rodGap(p,socket)>20&&rodGap([p[0]+pin[0],p[1]+pin[1]],socket)>10),'签头不可与掌片或腕钉重叠')
 check(['turn','pivot'].includes(d.joint),'缺少签头连接方式')
 const key=d.joint==='turn'?pair('key'):null
 if(key){
  check(rodGap(socket,key)>=5&&grips.every(p=>rodGap(p,key)>20&&rodGap([p[0]+pin[0],p[1]+pin[1]],key)>10),'定向销位置错误')
  eye('key',key)
 }else check(!d.key&&!svg.querySelector('[data-eye="key"]'),'活动铆眼不能携带定向销')
 return {id,svg,pin,grip,second,tip,socket,key,target:[tx,ty]}
}

// Two known locations on a rigid plate specify one planar transform. The
// second constraint can be a wrist, a keyed turning head or a planted tip.
function solveRodPlate(prop,head,other,goal){
 const [x,y]=prop.socket
 rodAssert(head?.every(Number.isFinite)&&other&&goal&&rodGap(prop.socket,other)>.01&&
  Math.abs(rodGap(head,goal)-rodGap(prop.socket,other))<.001,prop.id+' · 缺少方向约束或孔距改变')
 const a=(Math.atan2(goal[1]-head[1],goal[0]-head[0])-Math.atan2(other[1]-y,other[0]-x))/rad
 return [...rodPoint([head[0],head[1],a],-x,-y),a]
}
function plateFromControls(prop,control){
 const {head,wrist,turn,ground}=control
 rodAssert(!ground||prop.tip,prop.id+' · 缺少落点轴心')
 rodAssert(!turn||prop.key,prop.id+' · 活动铆眼无法传递转角')
 let pose
 if(ground&&prop.tip)pose=solveRodPlate(prop,head,prop.tip,ground)
 else if(wrist)pose=solveRodPlate(prop,head,prop.pin,wrist)
 else{
  rodAssert(prop.key&&turn,prop.id+' · 单个活动铆眼不能独自控角')
  pose=solveRodPlate(prop,head,prop.key,turn)
 }
 if(prop.key)rodAssert(turn&&rodGap(rodPoint(pose,...prop.key),turn)<.001,prop.id+' · 定向销错位')
 if(wrist)rodAssert(rodGap(rodPoint(pose,...prop.pin),wrist)<.001,prop.id+' · 腕钉错位')
 return pose
}
function checkRodReach(shaft,length,edge=580){
 const tail=rodPoint(shaft,0,length)
 rodAssert(shaft.every(Number.isFinite)&&tail[1]>edge,'杆尾未伸出台口')
}
