const pivots={torso:[160,205],head:[157,77],eyes:[144,32],palm:[138,149],farHand:[101,146],footL:[150,258],footR:[190,270]}
const transform=(x,y,r,sy,sx,sk)=>'translate('+x+' '+y+') rotate('+r+') skewX('+sk+') scale('+sx+' '+sy+')'
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x))
// Timing in frames at 30 fps. Matching consecutive values hold a pose.
function beat(f,keys){
 for(let i=1;i<keys.length;i++){
 const [a,x]=keys[i-1],[b,y]=keys[i]
 if(f<=b)return x+(y-x)*smooth((f-a)/(b-a))
 }
 return keys.at(-1)[1]
}

function classic(a,f,folk){
 if(folk){
  const u=f/30
  const blink=clamp(mods[0]/100+(a===0?Math.max(...[.4,.94].map(x=>smooth(1-Math.abs(u-x)/.15))):0))
  const wave=a===1?smooth(u/.62)*smooth((2.6-u)/.62):0
  const q=clamp(mods[2]/100+(a===2?smooth((u-.18)/.78)*smooth((2.19-u)/.85):0))
  const bob=Math.sin((u-.6)*pi*3.75)*wave,lean=mods[3]-q*6+wave
  return {blink,wave,q,bob,lean,nod:-blink*3-wave*5+bob*1.8+q*6}
 }
 const B=keys=>beat(f,keys)
 let blink=0,wave=0,q=0,bob=0,lean=0,nod=0,raise=0,depth=0
 if(a===0){
 blink=B([[0,0],[9,0],[11,1],[13,1],[16,0],[25,0],[27,1],[29,1],[31,0]])
 nod=B([[0,0],[5,0],[8,3],[12,-6],[15,1],[18,0],[24,0],[28,-4],[32,7],[35,5],[39,5],[42,0]])
 lean=B([[0,0],[6,0],[12,-1.3],[16,0],[28,-1],[32,2],[38,2],[42,0]])
 depth=B([[0,0],[9,.1],[14,0],[27,.32],[31,0]])
 }else if(a===1){
 wave=B([[0,0],[5,-.055],[9,-.055],[14,.71],[17,1.05],[20,1],[32,1],[37,.955],[43,1],[60,1],[63,1.04],[70,.04],[72,-.03],[76,0]])
 bob=B([[0,0],[10,0],[16,.94],[19,.55],[28,.55],[32,-1.1],[34,-.93],[37,-.93],[41,1.1],[43,.97],[46,.97],[50,-1],[52,-.82],[54,-.82],[58,.68],[61,.45],[64,.45],[71,0]])
 lean=B([[0,0],[6,-2.5],[9,-2.5],[17,3],[20,1.65],[29,1.65],[35,-.5],[43,2],[52,.25],[57,2.4],[63,2.4],[71,-1.6],[76,0]])
 nod=B([[0,0],[6,-4],[10,-4],[15,7],[19,4],[28,4],[34,1],[41,5],[51,0],[57,7],[63,7],[71,-3],[76,0]])
 raise=B([[0,0],[8,2],[16,-4],[19,-2],[61,-2],[70,3],[76,0]])
 depth=B([[0,0],[9,.25],[13,1],[18,0],[29,0],[33,.32],[37,0],[48,.36],[53,0],[64,0],[68,1],[73,0]])
 }else{
 q=B([[0,0],[8,0],[13,.29],[16,.29],[22,1],[25,.93],[28,.99],[40,.99],[43,1],[49,.42],[51,.42],[56,0],[60,.09],[65,0]])
 lean=B([[0,0],[7,2],[12,-3],[16,-3],[22,-8],[26,-5],[30,-6],[40,-6],[44,-8],[50,-3],[56,2.4],[60,-.9],[65,0]])
 nod=B([[0,0],[7,4],[13,-2],[16,-2],[23,-4],[27,7],[30,9],[40,9],[45,-1],[50,2],[56,8],[61,5],[66,5],[72,0]])
 depth=B([[0,0],[16,0],[20,.67],[24,0],[43,0],[49,.58],[51,.38],[55,.88],[59,0]])
 }
 return {blink:clamp(blink+mods[0]/100),wave,q:clamp(q+mods[2]/100),bob,lean:lean+mods[3],nod,raise,depth}
}

// Motion scores use integer frames. A cut reverses the whole rigid silhouette
// between samples, never interpolating its width through zero.
const clips=[
 ['眨眼','blink',42],['挥手','wave',78],['下蹲','squat',72],
 ['走路','walk',144],['转身','turn',78],['跳跃','jump',66],
 ['摔倒','fall',99],['抱拳','salute',84],['说话','talk',90]
]
const playlists=clips.map((_,i)=>[i]).concat([[3,4,5,6,7,8],clips.map((_,i)=>i)])
const names=clips.map(c=>c[0]).concat(['新动作连播','全部连播'])
const frames=playlists.map(list=>list.reduce((n,i)=>n+clips[i][2],0))
const dur=frames.map(n=>n/fps)
function clipAt(frame){
 const list=playlists[act]
 for(const a of list){
   if(frame<clips[a][2])return [a,Math.max(0,frame)]
   frame-=clips[a][2]
 }
 const a=list[list.length-1]
 return [a,clips[a][2]-1]
}
function track(time){
 const [a,f]=clipAt(Math.floor(time*fps+1e-6))
 const folk=actor().style==='folk'
 if(a<3)return classic(a,f,folk)
 const B=keys=>beat(f,keys),S=(u,v)=>smooth((f-u)/(v-u))
 const m={blink:0,wave:0,q:0,bob:0,lean:0,nod:0}
 const gain=folk?.85:1
 switch(a){
 case 3:{
  // Three alternating contacts per pass. Only the moving foot interpolates.
  const second=f>=60&&f<126
  const u=f<60?f-3:second?f-69:55
  const step=clamp(u/16.5)*3
  const r=-58*smooth(u/16.5)-36*smooth((u-33)/16.5)
  const l=-94*smooth((u-16.5)/16.5)
  const centre=(l+r)/2
  const swing=Math.sin(Math.PI*clamp((u%16.5)/16.5))*(u<49.5?1:0)
  const side=u<16.5||u>=33?'R':'L'
  const stride=clamp(u/49.5)*3, sway=Math.sin(stride*pi)
  const lift=Math.max(0,Math.sin(pi*clamp((f-54)/12)),Math.sin(pi*clamp((f-120)/12)))
  m.flip=second
  m.travel=(second?-94-centre:centre)+(f>=126?94:0)+(second?20:0)
  m.air=10*lift
  m.feet={L:[l-centre,0,0],R:[r-centre,0,0]}
  m.feet[side][1]=-17*swing
  m.feet[side][2]=-16*swing*Math.cos(pi*stride)*(side==='L'?-1:1)
  m.q=.12*Math.abs(sway)+.2*lift
  m.lean=-4*Math.abs(sway)+2*sway
  m.nod=4*sway+lift*7
  m.arm=sway*35*gain
  m.fore=sway*19*gain
  m.far=-sway*33*gain
  m.ribbon=-sway*9
  m.blink=lift**5
  break
 }
 case 4:{
  const flip=f>=18&&f<54
  const spin=Math.abs(f-(f<36?18:54))
  const lift=Math.max(0,1-(spin/5)**2)
  m.flip=flip
  m.travel=flip?20:0
  m.air=21*lift
  m.feet={L:[-9*lift,-7*lift,10*lift],R:[6*lift,-13*lift,-24*lift]}
  m.q=B([[0,0],[10,.36],[13,.32],[17,0],[21,0],[24,.54],[29,0],[39,0],[48,.33],[52,0],[57,0],[60,.43],[65,0]])
  m.lean=B([[0,0],[11,-8],[17,7],[18,-7],[25,4],[30,0],[42,0],[48,-7],[53,7],[54,-7],[61,3],[67,0]])
  m.nod=B([[0,0],[8,-10],[15,14],[18,-12],[26,9],[32,5],[39,5],[46,-11],[52,12],[54,-10],[61,6],[69,0]])
  m.arm=lift*62*gain+22*(S(21,28)-S(40,47))
  m.fore=lift*29-13*m.q
  m.far=-36*lift
  m.blink=lift**3
  m.ribbon=-26*lift+8*m.q
  m.depth=lift*.5
  break
 }
 case 5:{
  const v=clamp((f-17)/23),air=4*v*(1-v),tuck=Math.sin(pi*v)**2
  m.air=55*air
  m.q=B([[0,0],[6,.07],[12,.86],[15,.86],[17,0],[39,0],[43,1],[46,.94],[51,.08],[54,0],[57,.12],[62,0]])
  m.feet={L:[-18*tuck,-15*tuck,12*air],R:[15*tuck,-20*tuck,-35*air]}
  m.lean=-6*m.q+3*air
  m.nod=-6*m.q+10*air
  m.arm=-20*m.q+air*91*gain
  m.fore=-14*m.q+air*52*gain
  m.far=-74*air
  m.blink=B([[0,0],[11,0],[14,1],[17,0],[40,0],[42,1],[46,1],[48,0]])
  m.depth=tuck*.28
  m.ribbon=-21*air*Math.cos(pi*v)
  break
 }
 case 6:{
  // Slip, heel contact, back contact, rebound and a two-beat recovery.
  const roll=B([[0,0],[9,0],[15,13],[18,10],[24,56],[28,90],[32,79],[36,90],[40,88],[42,90],[58,90],[64,76],[68,80],[74,46],[80,0],[98,0]])
  const a=roll*rad,k=roll/90
  const kick=B([[0,0],[9,0],[17,1],[24,.5],[28,.1],[32,.81],[42,.18],[51,0],[61,0],[67,.9],[76,0]])
  m.roll=roll
  m.drop=84-Math.max(40*Math.sin(a)+84*Math.cos(a),62*Math.sin(a)-25*Math.cos(a))
  m.travel=-51*k
  m.feet={L:[-26*kick,-20*kick,20*kick],R:[0,0,-9*k]}
  m.q=B([[0,0],[8,.27],[15,0],[70,0],[80,.91],[83,.94],[90,0]])
  m.lean=-7*m.q
  m.nod=B([[0,0],[8,-6],[15,9],[25,-11],[28,-19],[34,-8],[51,-8],[59,-22],[70,-13],[82,6],[92,0]])
  m.arm=B([[0,0],[9,-7],[17,87],[21,73],[27,115],[35,30],[46,12],[59,12],[68,85],[75,90],[83,38],[93,0]])
  m.fore=m.arm*.55+kick*15
  m.far=50*k+kick*17
  m.ribbon=-roll*.89
  m.blink=B([[0,0],[25,0],[27,1],[39,1],[42,0],[46,0],[48,1],[51,0],[60,0],[65,1],[77,0]])
  break
 }
 case 7:{
  const salute=B([[0,0],[6,-.05],[10,0],[18,1],[58,1],[62,.96],[74,0]])
  const bow=B([[0,0],[24,0],[34,1],[39,.94],[49,.94],[55,0]])
  m.fist=f>=12&&f<69
  m.arm=salute*70
  m.fore=salute*9
  m.palm=salute*13
  m.far=salute*37
  m.q=.28*bow
  m.lean=-9*bow
  m.bend=-8*bow
  m.nod=-13*bow+3*salute
  m.blink=B([[0,0],[29,0],[32,1],[46,1],[50,0]])
  m.ribbon=bow*9
  break
 }
 case 8:{
  m.jaw=B([[0,0],[6,0],[9,19],[13,4],[16,27],[20,0],[23,12],[26,0],[33,0],[37,23],[41,8],[45,31],[48,24],[52,0],[58,0],[61,13],[64,0],[69,29],[73,7],[76,18],[80,0]])
  m.nod=B([[0,0],[9,5],[18,-4],[25,1],[32,1],[44,8],[51,0],[62,-4],[70,5],[81,0]])
  m.arm=40*gain*(S(26,37)-S(49,60))
  m.fore=m.arm*.58
  m.palm=6*Math.sin(f*.45)
  m.lean=-2*(S(6,16)-S(75,86))
  m.blink=B([[0,0],[26,0],[28,1],[31,0],[52,0],[54,1],[57,0]])
  break
 }
 }
 m.blink=clamp(m.blink+mods[0]/100)
 m.q=clamp(m.q+mods[2]/100)
 m.lean+=mods[3]
 return m
}


function rig(time){return assemble(track(time))}
// The shaft is rigid. Only the angle at the grip lags the joint.
function pose(time){
 const names=['knot','farHand','palm']
 const lag=$('drag').checked&&!$('split').checked
 const hist=lag?[1,2,3,4,5,6,7,8,9,10].map(f=>rig(Math.max(0,time-f/30))):[]
 const m=rig(time)
 const weights=[.12,.19,.24,.23,.16,.09,.04,-.01,-.035,-.025]
 names.forEach((name,i)=>{
  const [x,y]=m[name]
  const base=[787,104,299][i],angle=Math.atan2(x-base,790-y)
  let tail=0
  hist.forEach((past,j)=>{const [px,py]=past[name];tail+=weights[j]*(Math.atan2(px-base,790-py)-angle)})
  const r=(angle+Math.max(-.135,Math.min(.135,tail*(actor().style==='folk'?.71:.86))))/rad
  m['stick'+i]=[x,y,r,1.72,1,0]
 })
 return m
}
function bones(time){
 if($('split').checked)return Object.entries(pose(time)).filter(([key])=>!key.startsWith('stick')&&!['lid','farLid','pool'].includes(key)).map(([,v])=>v).map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5"/>').join('')
 return joints.map(line=>'<polyline fill="none" points="'+line.join(' ')+'"/>'+line.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5"/>').join('')).join('')
}
