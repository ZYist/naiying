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
 ['摔倒','fall',99],['抱拳','salute',84],['说话','talk',90],
 ['捧腹大笑','laugh',162],['捂嘴偷笑','giggle',78],['拍手叫好','clap',84],
 ['点头','nod',60],['吓一跳','startle',72],['笑翻在地','rofl',114],
 ['待机','idle',96],['奔跑','run',99],['后闪','dodge',66],
 ['出拳','punch',66],['踢腿','kick',60],['受击','hit',45],
 ['文生徐步','scholar',177],['花旦掐腰','maiden',135],['老生登场','elder',195],
 ['武生疾步','warrior',105],['风摆柳','willow',84],['扭身亮相','pose',69],
 ['提脚回身','pivot',87],['双袖抖','sleeves',81],['翻跟头','somersault',66]
]
const groups=[
 ['笑场',9,15],['基础',0,9],['通用',15,21],['身段',21,30]
]
const range=(start,end)=>clips.map((_,i)=>i).slice(start,end)
const playlists=clips.map((_,i)=>[i]).concat([range(9),range(0)],groups.map(([,a,b])=>range(a,b)))
const names=clips.map(c=>c[0]).concat(['新动作连播','全部连播'],groups.map(([name])=>name+'连播'))
const frames=playlists.map(list=>list.reduce((n,i)=>n+clips[i][2],0))
const dur=frames.map(n=>n/fps)
// One representative frame and a viewing cue for each button.
const accents=[
 [12,'眼皮合上，头跟着轻点。'],[41,'掌先扬起，再由腕子带出回摆。'],[34,'脚底不挪，屈膝下沉。'],
 [25,'左右换脚，前行后翻面折返。'],[36,'提身换面，站稳再回头。'],[28,'沉膝借力，最高处收脚。'],
 [45,'脚下一滑，后背触地再弹起。'],[40,'掌覆拳，合手后才躬身。'],[45,'下颌开合，配合抬手。'],
 [21,'仰头笑，双手一提再俯身抱紧，睁眼回气。'],[27,'掌掩嘴角，肩头跟着轻颤。'],[37,'双掌相迎，连拍三下。'],
 [17,'先抬头，再一重一轻点两下。'],[16,'骤然后仰，抬脚定住。'],[47,'笑倒在地，两脚交替蹬动。'],
 [32,'不挪脚，用胸片轻摆带出呼吸。'],[10,'蹬地短暂腾空，摆臂折返。'],[16,'屈膝后撤，再蹬地回到原位。'],
 [36,'两次直拳，第二次多停一拍。'],[24,'单足站稳，抬膝弹腿。'],[9,'后仰急停，再屈膝卸力。'],
 [35,'缓步轻摆双臂，抬头收步。'],[15,'一手掐腰，小步晃肩。'],[89,'躬身走迟步，停住点两次头。'],
 [14,'上身挺直，快步急停。'],[25,'腰先摆，胸、头和两手依次跟上。'],[30,'先沉后提，展臂后定住身形。'],
 [26,'先提一脚，再带动整副影偶回身。'],[21,'两次一组，腕子比肘晚两帧。'],[30,'团身翻一周，落地屈膝收势。']
]
function groupOf(i){
 return i>=clips.length+2?i-clips.length-2:groups.findIndex(([,a,b])=>i>=a&&i<b)
}
function clipAt(frame){
 const list=playlists[act]
 for(const a of list){
   if(frame<clips[a][2])return [a,Math.max(0,frame)]
   frame-=clips[a][2]
 }
 const a=list[list.length-1]
 return [a,clips[a][2]-1]
}
// Fast attack and a slower release give each chuckle a distinct stop.
function pulses(f,peaks){
 return Math.max(...peaks.map(p=>smooth(1-Math.abs(f-p)/(f<p?3:6))))
}
function laugh(m,wide){
 m.face=wide?'laughHead':'smileHead'
 m.blink=1
 m.jaw=wide?35:16
}
// Four changes of support, including the closing half-step. Advance in
// world coordinates, then subtract the centre so the planted ankle stays put.
function crossing(m,f,{start,step,stride,lift,flight=0}){
 const s=clamp((f-start)/(step*4))*4
 const foot=(i)=>smooth(s-i)
 const left=-stride*(foot(0)+2*foot(2)),right=-stride*(2*foot(1)+foot(3))
 const x=(left+right)/2,phase=s%1,wave=Math.sin(pi*s)
 const toe=Math.sin(pi*phase)
 m.feet={L:[left-x,0,0],R:[right-x,0,0]}
 const passing=m.feet[Math.floor(s)%2?'R':'L']
 passing[1]=-lift*toe
 passing[2]=-toe*21*Math.cos(phase*pi)
 m.travel=x
 m.air=flight*toe*toe
 return {x,wave,toe}
}
// The two passes are mirrored across the midpoint of the feet. The cut
// takes place while both ankles are clear of the floor.
function passes(m,f,style){
 const {step,start,stride}=style
 const span=step*4,half=span+12
 const returning=f>=start+half-6&&f<start+2*half-6
 const finished=f>=start+2*half-6
 const phase=crossing(m,finished?0:f-(returning?half:0),style)
 const turn=Math.min(...[1,2].map(n=>Math.abs(f-(start+n*half-6))))
 const hop=smooth(1-turn/6)
 m.flip=returning
 if(returning)m.travel=20-stride*3-phase.x
 m.air+=hop*12
 m.blink=hop**3
 return {...phase,hop}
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
 case 9:{
  if(actor().hasJoy){
   bellyLaugh(m,f,folk)
   break
  }
  // Keep the original single-link far arm for previously imported artwork.
  // Take a breath, three short laughs, fold at the waist, then relapse.
  // The two hands briefly part as the chest opens and meet on the downbeat.
  const hold=S(2,12)-S(146,160)
  const arch=B([[0,0],[11,-.34],[14,-.34],[21,1],[51,1],[63,-.26],[82,-.26],[91,.9],[119,.88],[127,-.37],[136,.36],[145,.36],[158,0]])
  const fold=B([[0,0],[49,0],[62,1],[68,.87],[73,1],[78,.95],[90,0],[116,0],[126,.58],[134,0]])
  const ha=pulses(f,[20,32,43,61,72,90,101,110,125,135,143])
  m.cup=f>=7&&f<154
  m.q=.13*hold+.57*fold+.115*ha
  m.lean=arch*9-14*fold-2.5*ha
  m.bend=3*arch-4*fold+ha*2
  m.nod=(16*arch-14*fold+ha*8)*gain
  m.far=-11*hold-10*m.q+3*ha-2*fold
  m.arm=-36*hold-13*ha+4*fold
  m.fore=-10*hold+6*ha-6*fold
  m.leftPalm=-6*hold+10*fold
  m.rightPalm=9*hold-16*fold
  m.ribbon=-18*arch+19*fold+ha*11
  if(f>=16&&f<147)laugh(m,ha>.34||arch>.65&&f<27)
  else m.blink=B([[0,0],[8,0],[13,1],[15,1],[16,0],[146,0],[147,1],[150,0]])
  break
 }
 case 10:{
  // A stifled laugh behind the hand. Hold the wrist over the mouth.
  const cover=B([[0,0],[6,-.035],[16,1],[60,1],[73,0]])
  const ha=pulses(f,[20,29,39,53])
  m.arm=cover*165
  m.fore=cover*41+ha*3
  m.palm=-cover*13
  m.far=-9*cover
  m.q=.12*cover+.09*ha
  m.lean=-3*cover-ha*2
  m.nod=-5*cover+4*ha
  m.ribbon=ha*7
  if(f>=16&&f<59)laugh(m,false)
  break
 }
 case 11:{
  const up=S(3,14)-S(68,81)
  const hit=B([[0,0],[16,0],[21,1],[23,1],[30,0],[36,1],[38,1],[46,0],[53,1],[55,1],[63,0],[67,.48],[75,0]])
  m.cup=f>=9&&f<76
  m.arm=up*23+hit*47
  m.fore=up*36-hit*22
  m.leftPalm=-64*up
  m.rightPalm=64*up
  m.far=up*40-hit*4
  m.q=.12*hit
  m.nod=up*5+hit*6
  m.lean=up*3-hit*5
  m.jaw=hit*19
  m.blink=pulses(f,[22,54])
  m.ribbon=hit*9
  break
 }
 case 12:{
  const yes=B([[0,0],[7,-.27],[11,-.27],[16,1],[19,1],[25,-.12],[30,-.12],[36,.87],[41,.87],[50,-.08],[56,0]])
  m.nod=-23*yes
  m.bend=-4*yes
  m.lean=-2*yes
  m.arm=-5*yes
  m.blink=pulses(f,[16,37])
  m.ribbon=8*yes
  break
 }
 case 13:{
  // Double take, recoil with palms up, hold, glance back and settle.
  const shock=B([[0,0],[8,-.2],[11,-.2],[16,1],[20,.84],[34,.84],[39,1],[44,.84],[49,.84],[61,0],[65,-.05],[70,0]])
  const recoil=clamp(shock)
  m.q=B([[0,0],[10,.21],[16,0],[21,.16],[35,.16],[39,.03],[47,.14],[57,.29],[65,0]])
  m.lean=shock*13
  m.nod=shock*8
  m.bend=shock*4
  m.arm=shock*88
  m.fore=shock*63
  m.palm=shock*33
  m.far=shock*83
  m.jaw=recoil*35
  m.feet={L:[-17*recoil,-19*recoil,16*recoil]}
  m.blink=pulses(f,[10,42,58])
  m.ribbon=-21*shock
  break
 }
 case 14:{
  // Belly laugh tips the whole puppet backwards. Alternate heel kicks
  // around a grounded back before rolling back onto both soles.
  const roll=B([[0,0],[9,0],[16,12],[21,10],[32,89],[37,74],[42,88],[49,83],[58,89],[66,82],[73,88],[81,77],[86,83],[95,0]])
  const a=roll*rad,k=roll/90,hold=S(0,10)-S(93,110)
  const ha=pulses(f,[13,21,34,44,54,63,74,84])
  const kick=S(26,34)-S(80,94)
  const bicycle=kick*Math.sin((f-32)*pi/10)
  m.roll=roll
  m.drop=84-Math.max(40*Math.sin(a)+84*Math.cos(a),62*Math.sin(a)-25*Math.cos(a))
  m.travel=-51*k
  m.feet={L:[-22*kick+16*bicycle,-16*kick-13*bicycle,22*bicycle],
          R:[-12*kick-17*bicycle,-18*kick+14*bicycle,-21*bicycle]}
  m.q=B([[0,0],[8,.22],[15,0],[85,0],[96,.81],[99,.81],[109,0]])
  m.nod=9*hold-23*k+ha*7
  m.cup=f>=6&&f<101
  m.far=-11*hold-10*m.q
  m.arm=-36*hold-5*ha
  m.fore=-11*hold+5*ha
  m.ribbon=-roll*.92
  if(f>=10&&f<98)laugh(m,ha>.22||f<26)
  break
 }
 case 15:{
  // Rest at the mark: sway around the waist pin and shift the gaze.
  const breath=Math.sin(2*pi*f/48),look=B([[0,0],[17,0],[27,1],[56,1],[65,0]])
  m.nod=2*breath+6*look
  m.bend=1.2*breath
  m.arm=3*breath
  m.fore=2*breath-6*look
  m.q=.035*(1-Math.cos(2*pi*f/48))
  m.blink=pulses(f,[17,67,76])
  m.ribbon=4*breath
  break
 }
 case 16:{
  const {wave:w,toe,hop}=passes(m,f,{start:5,step:8,stride:36,lift:25,flight:10})
  const go=S(0,7)-S(87,96)
  m.lean=-10*go+3*hop
  m.q=.35*go*(1-toe)+.14*hop
  m.nod=7*go+5*toe
  m.arm=(23*go+54*w)*gain
  m.fore=36*go+24*w
  m.far=-(54*w+7*go)
  m.ribbon=13*go-11*toe
  break
 }
 case 17:{
  const back=S(10,21)-S(38,54)
  const hop=Math.max(0,1-((f-15.5)/5.5)**2,1-((f-46)/8)**2)
  m.travel=82*back
  m.air=24*hop
  m.q=B([[0,0],[8,.46],[12,0],[20,0],[24,.6],[29,.36],[37,.36],[41,0],[53,0],[56,.26],[62,0]])
  m.lean=10*back+4*hop-8*m.q
  m.nod=-12*back
  m.arm=55*back+32*hop
  m.fore=52*back+12*hop
  m.far=37*hop-30*back
  m.feet={L:[-12*hop,-14*hop,10*hop],R:[8*hop,-6*hop,-19*hop]}
  m.ribbon=-16*back+hop*10
  break
 }
 case 18:{
  const guard=S(0,9)-S(49,62)
  const strike=B([[0,0],[12,0],[16,1],[19,1],[24,0],[31,0],[35,1],[40,1],[46,0]])
  m.nearFist=f>=5&&f<57
  m.fist=m.nearFist&&strike<.55
  m.arm=-31*guard+120*strike
  m.fore=58*guard-36*strike
  m.far=52*guard-61*strike
  m.lean=5*guard-15*strike
  m.q=.21*guard+.11*strike
  m.nod=13*strike
  m.ribbon=12*strike
  m.jaw=20*strike
  break
 }
 case 19:{
  const guard=S(0,10)-S(42,58)
  const lift=B([[0,0],[8,0],[15,1],[34,1],[44,0]])
  const hit=B([[0,0],[18,0],[22,1],[28,1],[35,0]])
  m.feet={L:[-8*lift-42*hit,-31*lift-25*hit,8*lift+54*hit]}
  m.lean=4*lift+9*hit
  m.q=.08*lift+.36*(guard-lift)
  m.nod=-11*hit
  m.arm=49*guard-71*hit
  m.fore=48*guard-12*hit
  m.far=48*lift+14*hit
  m.ribbon=-14*hit
  break
 }
 case 20:{
  // Impact is on frame 8. Two frames of stillness before the recoil.
  const recoil=B([[0,0],[6,0],[8,1],[10,1],[18,.44],[22,.47],[32,-.13],[42,0]])
  m.lean=13*recoil
  m.bend=9*recoil
  m.q=B([[0,0],[10,0],[17,.61],[23,.58],[33,.2],[42,0]])
  m.nod=16*recoil-16*m.q
  m.arm=-50*recoil
  m.fore=-29*recoil
  m.far=64*recoil
  m.jaw=27*clamp(recoil)
  m.blink=S(6,8)-S(18,23)
  m.ribbon=-32*recoil+18*m.q
  break
 }
 case 21:case 22:case 23:case 24:{
  // Jidong role types: same four transfers of weight, different carriage.
  const [step,stride,lift]=[[17,21,8],[12,16,14],[19,12,7],[8,30,16]][a-21]
  const end=10+4*step,hold=S(0,10)-S(end*2+9,end*2+18)
  const home=f>=end+9
  const u=home?end*2+9-f:f
  const {wave:w,toe}=crossing(m,u,{start:10,step,stride,lift})
  const bow=pulses(f,[end+3,end+13])
  if(a===21){
   m.arm=20*w*gain+9*hold
   m.fore=10*w+12*hold
   m.far=-23*w
   m.nod=4*hold+2*toe
   m.lean=-2*hold
   m.ribbon=6*w
  }else if(a===22){
   m.arm=-56*hold
   m.fore=-30*hold
   m.palm=-48*hold
   m.far=31*hold-27*w
   m.lean=6*w
   m.bend=-10*w
   m.nod=-9*hold+7*w
   m.ribbon=12*w
  }else if(a===23){
   m.lean=-11*hold
   m.q=.27*hold+.09*toe
   m.arm=18*hold+14*w
   m.fore=16*hold+8*w
   m.far=21*w
   m.nod=-13*bow+3*hold
   m.blink=bow
   m.ribbon=4*w
  }else{
   m.lean=-4*hold
   m.arm=44*w+25*hold
   m.fore=26*w+35*hold
   m.far=-42*w
   m.nod=7*hold
   m.q=.17*toe
   m.nearFist=hold>.6
   m.fist=m.nearFist&&w<-.32
   m.ribbon=11*w
  }
  break
 }
 case 25:{
  const sway=B([[0,0],[10,-.47],[24,1],[30,1],[46,-1],[51,-1],[66,.55],[79,0]])
  const echo=B([[0,0],[16,-.47],[30,1],[36,1],[52,-1],[57,-1],[72,.55],[83,0]])
  const open=S(0,17)-S(65,82)
  m.lean=9*sway
  m.bend=-12*echo
  m.nod=14*echo
  m.arm=42*open+41*sway
  m.fore=37*open+32*echo
  m.palm=24*echo
  m.far=36*open-51*sway
  m.q=.27*(open-Math.abs(sway))
  m.ribbon=24*echo
  break
 }
 case 26:{
  const show=B([[0,0],[8,-.18],[12,-.18],[18,1],[21,.94],[49,.94],[53,1],[67,0]])
  m.arm=114*show
  m.fore=56*show
  m.palm=-10*show
  m.far=23*show
  m.q=B([[0,0],[10,.55],[17,0],[21,.16],[49,.16],[56,.27],[67,0]])
  m.lean=6*show-9*m.q
  m.bend=-11*show
  m.nod=15*show
  m.ribbon=22*show+13*pulses(f,[21,56])
  m.blink=pulses(f,[11,56])
  break
 }
 case 27:{
  const lift=B([[0,0],[7,0],[16,1],[29,1],[38,0],[51,0],[59,1],[72,1],[82,0]])
  const turn=Math.min(Math.abs(f-26),Math.abs(f-68))
  const hop=smooth(1-turn/6)
  m.flip=f>=26&&f<68
  m.travel=m.flip?60:0
  m.feet={L:[-14*lift,-30*lift,24*lift],R:[0,0,0]}
  m.air=13*hop
  m.arm=61*lift
  m.fore=31*lift+29*hop
  m.far=-42*lift
  m.lean=5*lift
  m.nod=11*lift-18*hop
  m.blink=hop**3
  m.ribbon=18*lift-27*hop
  break
 }
 case 28:{
  const high=S(4,15)-S(63,79)
  const flick=pulses(f,[20,28,49,57])
  const wrist=pulses(f,[22,30,51,59])
  m.arm=61*high+19*flick
  m.fore=43*high+23*flick
  m.palm=44*wrist-24*flick
  m.far=42*high+23*flick
  m.farPalm=57*wrist
  m.q=.23*high-.12*flick
  m.nod=8*flick-3*high
  m.jaw=21*wrist
  m.ribbon=-14*wrist
  break
 }
 case 29:{
  // Rotate around the waist, not the hip. The shadow stays on the ground.
  const v=clamp((f-15)/30),air=4*v*(1-v),fold=Math.sin(pi*v)**2
  const roll=-360*smooth(v),r=roll*rad
  m.roll=roll
  m.travel=-55*Math.sin(r)
  m.drop=55*(Math.cos(r)-1)
  m.air=54*air
  m.poolX=0
  m.q=B([[0,0],[10,.84],[13,.84],[16,0],[44,0],[48,.93],[52,.85],[60,0]])
  m.feet={L:[-18*fold,-24*fold,25*air],R:[4*fold,-27*fold,-35*air]}
  m.lean=-7*m.q
  m.nod=-21*fold
  m.arm=96*air
  m.fore=57*air
  m.far=79*air
  m.ribbon=-38*air
  m.blink=fold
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
 const lag=$('drag').checked&&!$('split').checked
 const hist=lag?[1,2,3,4,5,6,7,8,9,10].map(f=>rig(Math.max(0,time-f/30))):[]
 return addRods(rig(time),hist)
}
function addRods(m,hist){
 const names=['knot','farHand','palm']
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
