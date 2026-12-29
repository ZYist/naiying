const skins=[['原版奶蛙']],names=['眨眼','挥手','下蹲','连播'],dur=[1.4,2.6,2.4,6.4]
let skin=0,act=3,t=0,run=true,mods=[0,0,0,0,0,0,0],last=0,joints=[]
const pivots={torso:[160,205],head:[157,77],eyes:[143,34],palm:[138,149],farHand:[101,146],footL:[150,258],footR:[190,270]}
const order=['legL','footL','legR','footR','far','torso','belly','head','eyes','lid','farHand','upper','fore','palm']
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
function track(time){
 const a=act===3?(time<1.4?0:time<4?1:2):act
 const f=(time-(act===3?[0,1.4,4][a]:0))*30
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
function amount(t){return track(t).q}
function lightAt(time){
 const {depth}=track(time),x=time/dur[act]*2*pi
 const on=$('lighting').checked&&!$('split').checked
 return [on?(.28+.09*Math.sin(3*x)+.04*Math.cos(11*x)+.13*depth):0,on?.31+1.45*depth:0,on?448+17*Math.sin(2*x):448]
}
const effects=[['glow','opacity'],['soften','stdDeviation'],['glow','cx']]
function light(t){let v=lightAt(t);effects.forEach(([id,k],j)=>$(id).setAttribute(k,v[j].toFixed(3)))}
function exportLight(copy){
 effects.forEach(([id,key],j)=>{
 let el=document.createElementNS(copy.namespaceURI,'animate')
 el.setAttribute('attributeName',key);el.setAttribute('dur',dur[act]/Number($('speed').value)+'s');el.setAttribute('repeatCount','indefinite')
 el.setAttribute('values',Array.from({length:dur[act]*30+1},(_,i)=>lightAt(i/30)[j].toFixed(3)).join(';'))
 copy.querySelector('#'+id).append(el)
 })
}
const legs=[
 ['leftShape','M122 196 C122 213 125 225 130 234 C134 242 143 255 145 261 L155 261 C156 246 159 231 161 217 Q163 205 155 196Z',
 'M132 213 C127 224 108 225 107 238 C106 249 140 252 145 261 L155 261 C152 249 143 248 136 241 Q167 239 166 218Z'],
 ['rightShape','M162 201 C163 219 167 231 173 244 C178 255 185 266 186 273 L195 273 C201 249 203 215 203 201 Q187 194 162 201Z',
 'M170 221 C164 230 141 233 142 245 C143 255 178 259 186 273 L195 273 C194 258 190 257 177 243 Q198 235 202 218Z']]
function shape(a,b,q){
 let nums=b.match(/[\d.]+/g),n=0
 return a.replace(/[\d.]+/g,x=>+(+x*(1-q)+nums[n++]*q).toFixed(2))
}
function updatePaths(t){light(t);$("canes").style.display=$("split").checked||!$("rods").checked?"none":"";$("landscape").style.display=$("land").checked?"":"none";for(let [id,a,b] of legs)$(id).setAttribute('d',shape(a,b,amount(t)))}
function exportPaths(copy){exportLight(copy);
 for(let [id,a,b] of legs){
 let el=document.createElementNS(copy.namespaceURI,'animate')
 for(let [k,v] of Object.entries({attributeName:'d',dur:dur[act]/Number($('speed').value)+'s',repeatCount:'indefinite',values:Array.from({length:dur[act]*30+1},(_,i)=>shape(a,b,amount(i/30))).join(';')}))el.setAttribute(k,v)
 copy.querySelector('#'+id).append(el)
 }}
function rig(time){
 const {blink,wave,q,bob,lean,nod,raise}=track(time)
 const split=$('split').checked,zoom=split?1.28:1.83,dy=split?106:40
 let map={},off=split?{knot:[-140,-22],ribbon:[34,-39],kneeL:[-52,33],kneeR:[49,32],head:[0,-42],upper:[122,-40],fore:[164,30],palm:[144,62],eyes:[-111,0],lid:[-111,0],footL:[-76,73],footR:[62,70],legL:[-52,33],legR:[49,32],far:[-100,-26],farHand:[-162,2],belly:[-109,47]}:{}
 const loc=([x,y])=>[450+(x-160)*zoom,dy+y*zoom]
 function put(id,p,r=0,sy=1,sx=1,sk=0){
 const [ox,oy]=off[id]||[0,0];map[id]=[...loc([p[0]+ox,p[1]+oy]),r,zoom*sy,zoom*sx,sk].map(v=>+v.toFixed(5))
 }
 const move=([x,y],[cx,cy],ang)=>[cx+(x-cx)*Math.cos(rad*ang)-(y-cy)*Math.sin(rad*ang),cy+(x-cx)*Math.sin(rad*ang)+(y-cy)*Math.cos(rad*ang)]
 const add=([x,y],[a,b])=>[x+a,y+b]
 const root=[160+q*7,205+q*25+raise],w=1+q*.045,h=1-.072*q
 const body=([x,y])=>move(add(root,[(x-160)*w,(y-205)*h]),root,lean)
 put('torso',root,lean,h,w)
 const neck=body(pivots.head),tilt=mods[4]+nod
 put('head',neck,lean+tilt)
 const eye=move(add(neck,[-14,-43]),neck,lean+tilt)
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
 put('upper',sh,ar);put('fore',elbow,br);put('palm',wrist,br+wave*35+bob*17)
 joints=[[eye,neck,sh,elbow,wrist],[neck,back,hand],[neck,root]]
 for(const s of ['L','R']){
 let f=pivots['foot'+s],l=s==='L'
 put('leg'+s,[0,0]);put('foot'+s,f)
 joints.push([root,body([l?141:183,204]),[l?143-22*q:186-28*q,l?233+5*q:239+6*q],f])
 }
 put('knot',neck,lean)
 for(let s of ['L','R'])put('knee'+s,s==='L'?[143-22*q,233+5*q]:[186-28*q,239+6*q])
 joints=joints.map(row=>row.map(loc))
 return map
}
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
  const r=(angle+Math.max(-.135,Math.min(.135,tail*.86)))/rad
  m['stick'+i]=[x,y,r,1.72,1,0]
 })
 return m
}
function bones(time){
 if($('split').checked)return Object.entries(pose(time)).filter(([key])=>!key.startsWith('stick')&&!key.startsWith('leg')).map(([,v])=>v).map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5"/>').join('')
 return joints.map(line=>'<polyline fill="none" points="'+line.join(' ')+'"/>'+line.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5"/>').join('')).join('')
}
