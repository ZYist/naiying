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
const catalogue=require('./catalog.cjs')
const role=require('node:path').basename(process.cwd())
await p.evaluate(()=>{pause(true);t=0;draw()})
assert.equal(await p.locator('#stage').getAttribute('data-scene'),catalogue[0].id)
assert.equal(await p.locator('#choices button').count(),catalogue.length)
const previews=new Set()
for(const {id} of catalogue){
 await p.click('#choices button[data-scene="'+id+'"]')
 const [still,animated,json,selected]=await p.evaluate(()=>[
   stageOnly(),encode(),JSON.parse($('editor').value),$('background').value
 ])
 assert.equal(selected,id)
 assert.equal(json.scene,id)
 assert(still===fs.readFileSync('../../stage/backdrops/'+id+'.svg','utf8'),'Background drift: '+id)
 assert(fs.existsSync('../../stage/previews/'+role+'-'+id+'.jpg'))
 assert(animated.includes('data-scene="'+id+'"'))
 assert(await p.evaluate(s=>!new DOMParser().parseFromString(s,'image/svg+xml').querySelector('parsererror'),animated))
 previews.add(still)
}
assert.equal(previews.size,catalogue.length)
await p.selectOption('#background','pond')
await p.uncheck('#land')
const saved=await p.inputValue('#editor')
await p.selectOption('#background','garden')
await p.fill('#editor',saved)
await p.click('#apply')
assert.equal(await p.inputValue('#background'),'pond')
assert.equal(await p.isChecked('#land'),false)
assert.equal(await p.locator('#landscape').evaluate(el=>el.style.display),'none')
console.log('Scene presets, standalone backgrounds, SMIL exports and JSON OK')

for(let file of ['blink','wave','squat','all']){
let svg=fs.readFileSync(file+'.svg','utf8')
assert(svg.includes('data-scene="garden"'))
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
 const parts=[...new Set([...svg.querySelectorAll('animateTransform')].map(el=>el.parentNode.id))]
 const pins=[
   ['torso',0,-55,'chest',0,-55],['torso',-16,-55,'belly'],
   ['torso',-19,-9,'thighL'],['torso',23,-9,'thighR'],
   ['chest',-3,-128,'head'],['chest',23,-104,'upper'],['chest',-29,-105,'far'],
   ['head',-13,-45,'eyes'],['head',-30,-43,'farEye'],['head',0,0,'knot'],
   ['eyes',-20,0,'lid'],['farEye',-20,0,'farLid'],
   ['upper',0,31,'fore'],['fore',-45,17,'palm'],['far',-30,46,'farHand'],
   ['knot',0,0,'stick0'],['farHand',0,0,'stick1'],['palm',0,0,'stick2']
 ]
 if(parts.includes('ribbon'))pins.push(['chest',29,-128,'ribbon'])
 for(let i=0;i<192;i++){
   svg.setCurrentTime(i/30)
   for(const id of parts){
     const m=matrix(id)
     const [sx,sy]=id.startsWith('stick')?[1,1.72]:[1.83,1.83]
     worst=Math.max(worst,Math.abs(Math.hypot(m.a,m.b)-sx),
       Math.abs(Math.hypot(m.c,m.d)-sy),Math.abs(m.a*m.c+m.b*m.d),
       Math.abs(m.a*m.d-m.b*m.c-sx*sy))
   }
   const at=(id,x=0,y=0)=>new DOMPoint(x,y).matrixTransform(matrix(id))
   for(const [parent,x,y,child,cx,cy] of pins){
     worst=Math.max(worst,gap(at(parent,x,y),at(child,cx,cy)))
   }
   for(const [side,u,v] of [['L',33,31],['R',39,36]]){
     const [a,b,k,f]=['thigh','shin','knee','foot'].map(id=>matrix(id+side))
     if(!i) feet[side]=f
     worst=Math.max(worst,gap(origin(a,u),origin(k)),gap(origin(b),origin(k)),
       gap(origin(b,v),origin(f)),gap(origin(f),origin(feet[side])),
       gap(origin(f,20),origin(feet[side],20)))
   }
 }
 return worst
})
console.log('192 frames, maximum rigid transform or joint deviation',error)
assert(error<.001)
}finally{await b.close()}})()
