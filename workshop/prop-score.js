// Operator marks use the 1140 × 660 shadow screen. Single-player marks
// below are relative to the left player's lane, shifted to centre the act.
const propFrames=144, soloShift=125
const propBeats={
 fold:[[0,'拈扇'],[32,'开屏'],[56,'回风'],[95,'轻摇'],[129,'合扇']],
 serve:[[0,'案上'],[19,'托底'],[57,'就唇'],[72,'轻啜'],[120,'归案']],
 thrust:[[0,'架枪'],[27,'蓄力'],[43,'直刺'],[79,'挑枪'],[125,'收势']],
 pass:[[0,'捧球'],[33,'离掌'],[52,'过顶'],[71,'接住'],[103,'回礼']]
}
function propBody(action,f,k,offset){
 const B=keys=>beat(f,keys)
 const q={blink:Math.max(0,...[12+k*7,65+k*17,116+k*4].map(i=>B([[i-3,0],[i,1],[i+1,1],[i+4,0]]))),
  wave:0,bob:0,lean:0,nod:0,q:.13,far:4,ribbon:4*Math.sin(f/7)}
 let shift=offset
 if(action==='fold'){
  const wind=B([[25,0],[32,1],[44,0],[56,1],[71,0],[81,1],[96,0],[106,1],[126,0]])
  Object.assign(q,{lean:-6+wind*4,nod:B([[0,-8],[25,-11],[33,11],[45,9],[88,4],[116,10],[126,-13],[140,-5]]),jaw:wind*5,far:15-17*wind,q:.22-wind*.14})
 }else if(action==='serve'){
  const reach=B([[0,0],[18,1],[27,1],[44,0],[94,0],[111,1],[124,1],[141,0]])
  const sip=B([[35,0],[57,1],[81,1],[99,0]])
  Object.assign(q,{q:.13+.26*reach,lean:-8*reach-3*sip,nod:-14*reach+4*sip+3,blink:Math.max(q.blink,B([[58,0],[64,1],[76,1],[81,0]])),far:11+11*reach})
 }else if(action==='thrust'){
  const strike=B([[0,0],[27,-.35],[31,-.35],[42,1],[49,1],[64,0],[79,.38],[90,.38],[118,0]])
  const step=B([[29,0],[41,1],[92,1],[112,0]])
  Object.assign(q,{q:.21+.27*Math.abs(strike),lean:-8*strike,nod:B([[0,0],[30,6],[45,9],[63,-9],[80,15],[100,-4],[126,2]]),hip:-8*strike,
   feet:{L:[-17*step,-11*Math.sin(step*pi),-7*Math.sin(step*pi)]},jaw:Math.max(0,strike)*9,ribbon:-17*strike})
 }else{
  const crouch=B(k?[[56,0],[70,.09],[79,.33],[94,0],[102,.1],[115,0]]:[[0,0],[21,.32],[33,0],[56,0],[69,.12],[85,0]])
  const look=B([[19,-7],[33,8],[50,27],[56,27],[71,0],[85,-14],[106,6],[118,-4],[126,5]])
  const reach=B(k?[[41,0],[69,1],[85,.5],[104,0]]:[[12,0],[31,1],[38,1],[52,0]])
  Object.assign(q,{nod:look,lean:-6*reach-8*crouch,q:.11+crouch,jaw:reach*8,far:7-24*reach})
 }
 q.travel=(k?shift:-shift)/1.54
 return assemble(q)
}
// Move the hanging ring through a thrown arc. The mass trails that ring,
// even while the two hands are both clear. Stop the free swing on catch.
function ballScore(p){
 const R=-p.socket[1],L=p.mass[1]+R
 const path=f=>{
  if(f>=33&&f<=71){
   const t=(f-33)/38
   return [454+218*t,288-R-4*130*t*(1-t)]
  }
  return duelTrack(f,[[0,423,341],[11,423,341],[23,440,370],[28,447,352],[33,454,288],[71,672,288],[80,704,354],[86,704,354],[103,712,305],[109,712,305],[117,711,318],[127,709,308],[143,709,308]]).map((n,i)=>n-(i?R:0))
 }
 const rows=[]
 // Small launch tilt, then a damped pendulum about the uniformly moving
 // horizontal support. The vertical parabola has constant acceleration.
 let a=9*rad,w=-.38
 for(let f=0;f<propFrames;f++){
  const head=path(f)
  if(f>33&&f<=71)for(let s=0;s<16;s++){
   const dt=1/(fps*16)
   w+=dt*(-(1850-8*130*(fps/38)**2)/L*Math.sin(a)-2.3*w);a+=w*dt
  }
  const angle=f<33?beat(f,[[0,0],[23,0],[33,9]]):f<=71?a/rad:beat(f,[[71,a/rad],[80,-5],[90,3],[100,0]])
  const pos=poseAtRod(p,head,angle),owner=f<33?0:f<71?-1:1,flip=owner===1?-1:1
  const control={head,flip}
  if(owner<0)control.mass=rodPoint(pos,...p.mass)
  else control.wrist=gripFrame(pos,p.holds[0],flip).wrist
  rows.push({...solveHeldProp(p,control),owner})
 }
 return rows
}
function propScore(p,f,m){
 const mark=(...keys)=>{const q=duelTrack(f,keys);q[0]+=soloShift;return q}
 let pos,opening=0,owner=0
 if(p.action==='fold'){
  pos=mark([0,417,337,-42],[13,417,337,-42],[22,439,312,-70],[32,446,293,-97],[39,446,293,-97],
   [46,454,302,-80],[56,433,291,-116],[60,433,291,-116],[71,455,305,-77],[81,433,289,-116],
   [85,433,289,-116],[95,454,303,-78],[106,434,289,-112],[111,434,289,-112],[120,448,306,-72],[129,426,330,-49],[143,419,334,-46])
  opening=p.spread*beat(f,[[0,0],[19,0],[30,1],[116,1],[127,0]])
 }else if(p.action==='serve'){
  owner=f>=19&&f<120?0:-1
  const tilt=beat(f,[[0,0],[57,0],[69,-11],[76,-11],[85,0]])
  const mouth=duelWorld(0,rodPoint(m.head,-36*1.54,-31*1.54))
  const sip=minusPoint(mouth,rodPoint([0,0,tilt],...p.lip))
  pos=mark([0,469,351,0],[26,469,351,0],[42,451,309,0],[50,452,307,0],[89,452,307,0],[97,452,309,0],[114,469,351,0])
  const w=beat(f,[[42,0],[57,1],[85,1],[98,0]])
  pos=[pos[0]*(1-w)+sip[0]*w,pos[1]*(1-w)+sip[1]*w,tilt]
 }else{
  pos=mark([0,338,356,-29],[12,338,356,-29],[27,317,362,-10],[31,317,362,-10],[42,389,310,-3],[49,389,310,-3],
   [58,352,329,-6],[65,329,363,-1],[70,329,363,-1],[79,357,345,-40],[90,357,345,-40],[100,351,334,-14],[110,334,368,-9],[125,339,354,-29],[143,339,354,-29])
 }
 const input={head:rodPoint(pos,...p.socket)}
 if(owner<0)input.rest=pos.slice(0,2)
 else input.wrist=gripFrame(pos,p.holds[0]).wrist
 if(p.guide)input.guide=rodPoint([...pos.slice(0,2),pos[2]+opening],...p.guide)
 return {...solveHeldProp(p,input),owner}
}
function rehearseProp(p,lead){
 const n=p.action==='pass'?2:1,seq=n===2?ballScore(p):[],cast=[],shift=n===2?0:soloShift
 for(let k=0;k<n;k++){
  skin=actors.findIndex(a=>a.id===(k?(lead==='naiying'?'naihua':'naiying'):lead))
  const id=actor().id,folk=actor().style==='folk'
  const data=Array.from({length:propFrames},(_,f)=>propBody(p.action,f,k,shift))
  if(!k&&n===1)data.forEach((m,f)=>seq.push(propScore(p,f,m)))
  const tracks=p.holds.map((h,j)=>seq.map(q=>{
   const flip=k?-1:1
   const grip=q.owner===k?q.grips[j]:gripFrame(q.pose,h,flip)
   return {...grip,closed:q.owner===k}
  }))
  const near=tracks[0],time=p.action==='pass'?(k?71:33):19
  const landing=near[time].wrist
  const idle=(f)=>{
   const [x,y]=landing
   if(p.action==='serve')return duelTrack(f,[[0,503,370,-10],[5,503,370,-10],[18,x,y,0],[120,x,y,0],[136,503,370,-10]])
   return k?duelTrack(f,[[0,750,373,-8],[42,750,373,-8],[62,719,318,5],[70,x,y,2]]):
    duelTrack(f,[[33,x,y,7],[39,433,285,19],[51,402,327,-6],[74,385,370,-18],[98,385,370,-18],[112,417,335,10],[125,397,350,-7]])
  }
  data.forEach((m,f)=>{
   for(const tr of tracks){
    const g=tr[f],target=g.closed?g.wrist:idle(f)
    try{pinArm(m,k,g.near,target,g.closed,g.closed?0:target[2])}catch(e){throw Error(p.name+' F'+f+' · '+e.message)}
   }
  })
  const targets=(n===1?[305,440,542]:k?[969,865,758]:[171,275,383]).map(x=>duelLocal(k,[x,580]))
  data.forEach((m,i)=>addRods(m,Array.from({length:10},(_,j)=>data[Math.max(i-1-j,0)]),targets))
  cast.push({k,id,folk,data,tracks})
 }
 for(const [i,v] of seq.entries()){
  for(const [j,pt] of v.heads.entries()){
   if(i)rodAssert(rodGap(pt,seq[i-1].heads[j])<=34,p.name+' F'+i+' · 签头跳变')
   rodAssert(pt[0]>20&&pt[0]<1120&&pt[1]>32&&pt[1]<555,p.name+' · 签头离幕')
  }
 }
 return {seq,cast}
}
