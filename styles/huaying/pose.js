const skins=[['原版奶蛙']],names=['眨眼','挥手','下蹲','连播'],dur=[1.4,2.6,2.4,6.4]
let skin=0,act=3,t=0,run=true,mods=[0,0,0,0,0,0,0],last=0,joints=[]
const pivots={torso:[160,205],head:[157,77],eyes:[144,32],palm:[138,149],farHand:[101,146],footL:[150,258],footR:[190,270]}
const transform=(x,y,r,sy,sx,sk)=>'translate('+x+' '+y+') rotate('+r+') skewX('+sk+') scale('+sx+' '+sy+')'
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x))
function amount(time){
 const u=time-(act===3?4:0)
 return clamp(mods[2]/100+((act===2||act===3)?smooth((u-.18)/.78)*smooth((2.19-u)/.85):0))
}
function updatePaths(t){$("canes").style.display=$("split").checked||!$("rods").checked?"none":"";$("landscape").style.display=$("land").checked?"":"none";}
function exportPaths(copy){}
function pose(time){
 const a=act===3?(time<1.4?0:time<4?1:2):act,u=time-(act===3?[0,1.4,4][a]:0)
 const blink=clamp(mods[0]/100+(a===0?Math.max(...[.4,.94].map(x=>smooth(1-Math.abs(u-x)/.15))):0))
 const wave=a===1?smooth(u/.62)*smooth((2.6-u)/.62):0,q=amount(time)
 const bob=Math.sin((u-.6)*pi*3.75)*wave,lean=mods[3]-q*6+wave
 const split=$('split').checked,zoom=split?1.28:1.83,dy=split?106:40
 let map={},off=split?{knot:[-140,-22],ribbon:[34,-39],kneeL:[-52,33],kneeR:[49,32],head:[0,-42],upper:[122,-40],fore:[164,30],palm:[144,62],eyes:[-111,0],lid:[-111,0],footL:[-76,73],footR:[62,70],thighL:[-52,33],thighR:[49,32],shinL:[-88,43],shinR:[83,44],farEye:[0,-42],far:[-100,-26],farHand:[-162,2],belly:[-109,47]}:{}
 const loc=([x,y])=>[450+(x-160)*zoom,dy+y*zoom]
 function put(id,p,r=0,sy=1,sx=1,sk=0){
 const [ox,oy]=off[id]||[0,0];map[id]=[...loc([p[0]+ox,p[1]+oy]),r,zoom*sy,zoom*sx,sk].map(v=>+v.toFixed(5))
 }
 const move=([x,y],[cx,cy],ang)=>[cx+(x-cx)*Math.cos(rad*ang)-(y-cy)*Math.sin(rad*ang),cy+(x-cx)*Math.sin(rad*ang)+(y-cy)*Math.cos(rad*ang)]
 const add=([x,y],[a,b])=>[x+a,y+b]
 const root=[160+q*7,205+q*25],w=1+q*.045,h=1-.072*q
 const body=([x,y])=>move(add(root,[(x-160)*w,(y-205)*h]),root,lean)
 constrainPelvis(root,body)
 put('torso',root,lean,h,w)
 const neck=body(pivots.head),tilt=mods[4]-blink*3-wave*5+bob*1.8+q*6
 put('head',neck,lean+tilt)
 const eye=move(add(neck,[-13,-45]),neck,lean+tilt)
 put('farEye',move(add(neck,[-30,-43]),neck,lean+tilt),lean+tilt,Math.max(.01,1-blink))
 put('eyes',eye,lean+tilt,Math.max(.01,1-blink))
 put('lid',eye,lean+tilt,blink,blink)
 const swell=mods[6]/100+.068*q+.016*wave+.009*blink
 put('belly',body([144,150+q*3]),lean,h*(1-.63*swell),w*(1+swell))
 const back=body([131,100]),swing=mods[5]+lean+wave*7+q*10+bob*1.8
 put('far',back,swing)
 const hand=move(add(back,[-30,46]),back,swing)
 put('farHand',hand,swing*.67)
 const sh=body([183-3*wave,101-3*wave]),ar=lean+wave*73+mods[1]+bob*2,br=lean+wave*37+bob*12+mods[1]*.65
 const elbow=move(add(sh,[0,31]),sh,ar),wrist=move(add(elbow,[-45,17]),elbow,br)
 put('upper',sh,ar);put('fore',elbow,br);put('palm',wrist,br+wave*34+bob*14)
 joints=[[eye,neck,sh,elbow,wrist],[neck,back,hand],[neck,root]]
 placeLegs(root,body,put,joints)
 for(const [i,pos,dx] of [[0,neck,291],[1,hand,-182],[2,wrist,-122]]){
 const pt=loc(pos),len=Math.hypot(dx,720-pt[1])
 map['stick'+i]=[...pt,-Math.atan2(dx,720-pt[1])/rad,len/500,1,0]
 }
 put('knot',neck,lean)
 put('ribbon',body([189,77]),lean-6*wave+4*bob+13*q)
 joints=joints.map(row=>row.map(loc))
 return map
}
function bones(time){
 if($('split').checked)return Object.entries(pose(time)).filter(([key])=>!key.startsWith('stick')).map(([,v])=>v).map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5"/>').join('')
 return joints.map(line=>'<polyline fill="none" points="'+line.join(' ')+'"/>'+line.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5"/>').join('')).join('')
}
