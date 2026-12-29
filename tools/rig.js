// All puppet pieces have exactly one rotation and a fixed drawing scale.
function assemble(m){
 const {blink,wave,q,bob,lean,nod,raise=0,roll=0,travel=0,drop=0,air=0}=m
 const folk=actor().style==='folk'
 const {extras}=actor()
 const dir=m.flip?-1:1
 const split=$('split').checked,zoom=split?1.03:1.54,dy=split?146:126
 const off=split?{laughHead:[0,-42],smileHead:[0,-42],cupL:[-162,2],cupR:[144,62],nearFist:[144,62],jaw:[0,-42],fist:[-162,2],knot:[-140,-22],ribbon:[34,-39],kneeL:[-52,33],kneeR:[49,32],head:[0,-42],upper:[122,-40],fore:[164,30],palm:[144,62],eyes:[-111,0],footL:[-76,73],footR:[62,70],thighL:[-52,33],thighR:[49,32],shinL:[-88,43],shinR:[83,44],farEye:[0,-42],far:[-100,-26],farHand:[-162,2],belly:[-109,47],chest:[44,-26]}:{}
 const map={}
 const loc=([x,y])=>{
  const [u,v]=turn([0,0],[x-160,y-205],roll)
  return [450+(travel+dir*u)*zoom,dy+(205+drop-air+v)*zoom]
 }
 const add=([x,y],[a,b])=>[x+a,y+b]
 function turn(origin,[x,y],angle){
   const c=Math.cos(rad*angle),s=Math.sin(rad*angle)
   return add(origin,[x*c-y*s,x*s+y*c])
 }
 function put(id,p,r=0){
   map[id]=[...loc(add(p,off[id]||[0,0])),dir*(r+roll),zoom,dir*zoom,0].map(v=>+v.toFixed(5))
 }
 const root=[160+q*10,205+q*28+raise]
 const pelvis=([x,y])=>turn(root,[x-160,y-205],lean)
 const feet={}
 for(const side of ['L','R']){
   const [x,y,r]=m.feet?.[side]||[0,0,0]
   feet[side]=[...add(pivots['foot'+side],[x,y]),r]
 }
 constrainPelvis(root,pelvis,feet)
 put('torso',root,lean)
 const waist=pelvis([160,150])
 const pitch=lean-10*q+3*wave-1.5*blink+bob*.65+(m.bend||0)
 const chest=([x,y])=>turn(waist,[x-160,y-150],pitch)
 put('chest',chest([160,205]),pitch)
 const apron=pelvis([144,150])
 put('belly',apron,lean+mods[6]+6*q-2*wave+blink)
 const neck=chest(pivots.head),head=pitch+mods[4]+nod+5*q
 put('head',neck,head)
 put('jaw',turn(neck,[-19,-31],head),head-(m.jaw||0))
 put('knot',neck,pitch)
 if(extras.has('ribbon'))put('ribbon',chest([189,77]),pitch-6*wave+4*bob+13*q+(m.ribbon||0))
 const eye=turn(neck,[-13,-45],head)
 put('eyes',eye,head)
 put('farEye',turn(neck,[-30,-43],head),head)
 // Swap plates at the neck. A legacy puppet keeps its hinged jaw.
 const face=m.face&&extras.has(m.face)?m.face:null
 for(const id of ['head','jaw','eyes','farEye'])map[id][6]=face?0:1
 for(const id of ['laughHead','smileHead'])if(extras.has(id)){
   put(id,neck,head)
   map[id][6]=face===id?1:0
 }
 // Hinged shutters live inside the eye sockets in local coordinates.
 for(const id of ['lid','farLid'])map[id]=[-20,0,-72*(1-blink),1,1,0]
 const back=chest([131,100]),swing=mods[5]+pitch+wave*7+q*10+bob*1.8+(m.far||0)
 put('far',back,swing)
 const hand=turn(back,[-30,46],swing)
 put('farHand',hand,swing*.67+(m.farPalm||0))
 put('fist',hand,swing*.67)
 map.farHand[6]=m.fist?0:1
 map.fist[6]=m.fist?1:0
 const sh=chest([183,101]),ar=pitch+wave*73+mods[1]+bob*2+(m.arm||0),br=pitch+wave*37+bob*12+mods[1]*.65+(m.fore||0)
 const elbow=turn(sh,[0,31],ar),wrist=turn(elbow,[-45,17],br)
 put('upper',sh,ar)
 put('fore',elbow,br)
 put('palm',wrist,br+wave*(folk?34:35)+bob*(folk?14:17)+(m.palm||0))
 // The front and back palms turn over without moving either rod pin.
 if(extras.has('cupL')){
   put('cupL',hand,pitch+(m.leftPalm||0))
   map.cupL[6]=m.cup?1:0
   if(m.cup)map.farHand[6]=map.fist[6]=0
 }
 if(extras.has('cupR')){
   put('cupR',wrist,pitch+(m.rightPalm||0))
   map.cupR[6]=m.cup?1:0
   map.palm[6]=m.cup?0:1
 }
 if(extras.has('nearFist')){
   put('nearFist',wrist,br)
   map.nearFist[6]=m.nearFist?1:0
   map.palm[6]=m.nearFist||map.cupR?.[6]?0:1
 }
 joints=[[eye,neck,sh,elbow,wrist],[neck,back,hand],[neck,waist,root],[waist,apron]]
 placeLegs(root,pelvis,put,joints,feet)
 map.pool=[(m.poolX??travel)*zoom,0,0,1,1,0,split?0:.17-air*.0024]
 joints=joints.map(row=>row.map(loc))
 return map
}
