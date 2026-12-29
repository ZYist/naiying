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
 const map=assemble({blink,wave,q,bob,lean,nod:-blink*3-wave*5+bob*1.8+q*6},true)
 ;['knot','farHand','palm'].forEach((name,i)=>{
   const [x,y]=map[name]
   map['stick'+i]=[x,y,-Math.atan2([291,-182,-122][i],720-y)/rad,1.72,1,0]
 })
 return map
}
function bones(time){
 if($('split').checked)return Object.entries(pose(time)).filter(([key])=>!key.startsWith('stick')&&!['lid','farLid'].includes(key)).map(([,v])=>v).map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5"/>').join('')
 return joints.map(line=>'<polyline fill="none" points="'+line.join(' ')+'"/>'+line.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5"/>').join('')).join('')
}
