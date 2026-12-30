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

// External grip assets first pass the drawing allow-list in parseGripAsset.
function readHandProp(id,source){
 const doc=new DOMParser().parseFromString(source,'image/svg+xml'),svg=doc.documentElement
 const d=svg.dataset,joint=d.joint
 const check=(ok,msg)=>rodAssert(ok,id+' · '+msg)
 check(!doc.querySelector('parsererror')&&svg.localName==='svg'&&svg.namespaceURI===xmlNS&&
  ['naiying-prop-2','naiying-prop-3'].includes(d.prop)&&d.id===id&&!svg.hasAttribute('transform'),'皮片格式错误')
 const box=nums(svg.getAttribute('viewBox')||''),pins=rows(d.pins)
 check(box.length===4&&box.every(Number.isFinite)&&box[2]>0&&box[3]>0,'画幅错误')
 const fold=d.prop==='naiying-prop-3'&&joint==='fold',dual=joint==='dual'||fold
 check((fold||['fixed','pivot','dual'].includes(joint))&&d.mode===(dual?'dual-rod':'single-rod')&&
  validRodPins(d.mode,pins)&&pins.every(p=>p[2]>0&&p[2]<1140&&p[3]>=580),'检查机构、签数和入幕方向')
 check(d.key===undefined&&!svg.querySelector('[data-eye="key"]'),'旧转头缺少转动来源')
 check(!dual||Math.abs(pins[0][2]-pins[1][2])>=32,'双签需分别入幕')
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
 const grip=pair('grip'),pin=pair('wrist')
 const second=d.second===undefined?null:pair('second')
 const tip=d.tip===undefined?null:pair('tip')
 check(grip[0]===0&&grip[1]===0&&inside(grip)&&Math.hypot(...pin)>0,'检查握位与腕钉')
 if(second)check(second[0]>=36&&second[1]===0&&inside(second),'副握位错误')
 if(tip)check(tip[0]>0&&tip[1]===0&&inside(tip),'尖端错误')
 const socket=pins[0].slice(0,2),guide=dual?pins[1].slice(0,2):null
 const bind=joint==='fixed'?pair('bind'):null,bend=bind?Number(d.bend):null
 if(bind)check(d.bend?.trim()&&Number.isFinite(bend)&&Math.abs(bend)<=180,'缺少刚接折角')
 else check(d.bind===undefined&&d.bend===undefined,'活动眼不能传递指定转角')
 const grips=second?[grip,second]:[grip]
 const wrists=[pin,...(second?[d.secondWrist?pair('secondWrist'):pin]:[])]
 const hands=[d.hand||'wrap',d.secondHand||'wrap']
 if(d.prop==='naiying-prop-3'){
  check(!!d.name?.trim()&&!!d.action&&!!d.hand&&(!second||!!d.secondHand&&!!d.secondWrist),'缺少名称、动作或手型')
  if(d.action==='duel')check(hands.every(hand=>hand==='wrap'),'学剑使用环握掌')
 }
 const holds=grips.map((at,i)=>({at,wrist:wrists[i],hand:hands[i],near:i===0}))
 check(holds.every(h=>Math.hypot(...h.wrist)>0),'腕钉与握位重合')
 const eyes=[['pole',socket],...(guide?[['guide',guide]]:bind?[['bind',bind]]:[])]
 check(svg.querySelectorAll('[data-eye]').length===eyes.length,'铆眼总数错误')
 for(const [name,p] of eyes){
  eye(name,p)
  check(holds.every(({at:g,wrist:w})=>rodGap(g,p)>20&&rodGap([g[0]+w[0],g[1]+w[1]],p)>10),'签头不可与掌片或腕钉重叠')
  if(name!=='pole')check(rodGap(socket,p)>10,'两处连接过近')
 }
 return {id,svg,joint,pin,grip,second,tip,socket,guide,bind,bend,pins,holds,target:pins[0].slice(2)}
}

function poseAtRod(prop,head,a){
 rodAssert(Number.isFinite(a)&&head?.length===2&&head.every(Number.isFinite),'无效的签头或朝向')
 return [...rodPoint([...head,a],-prop.socket[0],-prop.socket[1]),a]
}
function solveRodPlate(prop,head,other,goal){
 const [x,y]=prop.socket
 rodAssert(head?.every(Number.isFinite)&&other&&goal&&rodGap(prop.socket,other)>.01&&
  Math.abs(rodGap(head,goal)-rodGap(prop.socket,other))<.001,prop.id+' · 缺少方向约束或孔距改变')
 return poseAtRod(prop,head,(Math.atan2(goal[1]-head[1],goal[0]-head[0])-Math.atan2(other[1]-y,other[0]-x))/rad)
}
function plateFromControls(prop,control){
 const {head,wrist,guide,shaft,swing,ground}=control
 const check=(ok,msg)=>rodAssert(ok,prop.id+' · '+msg)
 check(control.turn==null&&control.angle==null&&!!guide===!!prop.guide,'检查签头数，禁用虚拟转头')
 check((shaft!=null)===(prop.joint==='fixed'),'刚接签必须且只能从杆身取角')
 check(!ground||prop.tip,'缺少落地骨点')
 check(!swing||(prop.joint==='pivot'&&!wrist&&isSwingSample(swing)&&rodGap(swing.A,head)<.001),'活动眼只接受同一支点的积分状态')
 let pose
 if(guide)pose=solveRodPlate(prop,head,prop.guide,guide)
 else if(prop.joint==='fixed')pose=poseAtRod(prop,head,shaft-prop.bend)
 else if(wrist)pose=solveRodPlate(prop,head,prop.pin,wrist)
 else if(swing)pose=poseAtRod(prop,head,swing.a/rad)
 else if(ground)pose=solveRodPlate(prop,head,prop.tip,ground)
 else check(false,'活动眼脱手后缺少摆动状态')
 if(wrist)check(rodGap(rodPoint(pose,...prop.pin),wrist)<.001,'腕钉错位')
 if(ground)check(rodGap(rodPoint(pose,...prop.tip),ground)<.001,'落点与操签冲突')
 return pose
}
function checkRodReach(shaft,length,edge=580){
 const tail=rodPoint(shaft,0,length)
 rodAssert(shaft.every(Number.isFinite)&&tail[1]>edge,'杆尾未伸出台口')
}
