const fs=require('fs'),{chromium}=require('playwright'),assert=require('assert')
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)})
try{
let p=await b.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>{throw e})
await p.setContent(fs.readFileSync('index.html','utf8'))
await p.click('#reset')
for(let [i,k] of [[4,'head'],[5,'far'],[6,'belly']]){
let before=await p.locator('#'+k).getAttribute('transform')
await p.locator('#m'+i).fill('7')
assert.notEqual(before,await p.locator('#'+k).getAttribute('transform'))
}
await p.click('#split');await p.click('#bones');await p.click('#split')
await p.click('summary')
await p.fill('#editor',JSON.stringify({skin:'原版奶蛙',action:'下蹲',offsets:[0,0,0,0]}));await p.click('#apply');assert.equal(await p.textContent('#info'),'已载入')
for(let file of ['blink','wave','squat','all']){
let svg=fs.readFileSync(file+'.svg','utf8')
assert(await p.evaluate(s=>!new DOMParser().parseFromString(s,'image/svg+xml').querySelector('parsererror'),svg))
}
console.log('controls + SVG OK')
await p.goto("about:blank")
await p.setContent('<style>svg{width:900px}</style>'+fs.readFileSync('all.svg','utf8'))
const error=await p.evaluate(()=>{
 const svg=document.querySelector('svg')
 svg.pauseAnimations()
 const matrix=id=>document.getElementById(id).getCTM()
 const origin=(m,y=0)=>new DOMPoint(0,y).matrixTransform(m)
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 let worst=0
 const feet={}
 for(let i=0;i<192;i++){
   svg.setCurrentTime(i/30)
   for(const [side,u,v] of [['L',33,31],['R',39,36]]){
     const [a,b,k,f]=['thigh','shin','knee','foot'].map(id=>matrix(id+side))
     if(!i) feet[side]=f
     for(const m of [a,b,k,f]){
       worst=Math.max(worst,Math.abs(Math.hypot(m.a,m.b)-1.83),
         Math.abs(Math.hypot(m.c,m.d)-1.83),Math.abs(m.a*m.c+m.b*m.d))
     }
     worst=Math.max(worst,gap(origin(a,u),origin(k)),gap(origin(b),origin(k)),
       gap(origin(b,v),origin(f)),gap(origin(f),origin(feet[side])),
       gap(origin(f,20),origin(feet[side],20)))
   }
 }
 return worst
})
console.log('192 frames, maximum leg or foot deviation',error)
assert(error<.001)
}finally{await b.close()}})()
