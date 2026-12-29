const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const builtins=require('../characters/catalog.json').length
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
try{
const p=await b.newPage({offline:true})
p.setDefaultTimeout(7000)
p.on('pageerror',e=>{throw e})
await p.setContent(fs.readFileSync('index.html','utf8'))
await p.evaluate(()=>{pause(true);act=4;t=1.1;chooseStage('pond')})
await p.click('#skins button:nth-child(2)')
assert.deepEqual(await p.evaluate(()=>[actor().id,t,act,$('background').value]),['naihua',1.1,4,'pond'])
await p.setInputFiles('#roleFile','characters/template.svg')
await p.waitForFunction(n=>actors.length===n+1,builtins)
assert.equal(await p.evaluate(()=>actor().key),'template@1.0')
await p.evaluate(()=>{
 for(const bad of [library.sample.replace('id="jaw"','id="lost"'),library.sample.replace('</svg>','<script>alert(1)</script></svg>'),library.sample.replace('data-name="青衣"','onload="alert(1)"')]){
  let blocked=false
  try{parseCharacter(bad)}catch{blocked=true}
  if(!blocked)throw Error('invalid SVG accepted')
 }
 for(const s of stages){chooseStage(s.id);if($('stage').dataset.scene!==s.id)throw Error(s.id)}
 importCharacter(library.sample.replace('data-version="1.0"','data-version="1.1"'))
 if(actor().key!=='template@1.1')throw Error('version not selected')
 importCharacter(library.sample)
 let collision=false
 try{importCharacter(library.sample.replace('青衣','另一款'))}catch{collision=true}
 if(!collision||actor().key!=='template@1.0')throw Error('version overwrite')
})
for(const [i,f] of ['stage/previews/naiying-garden.jpg','stage/backdrops/temple.svg'].entries()){
 await p.setInputFiles('#bgFile',f)
 await p.waitForFunction(n=>library.backgrounds.length===n,i+1)
}
assert.equal(await p.evaluate(()=>$('background').value),'local-2')
const [file]=await Promise.all([p.waitForEvent('download'),p.click('#project')])
const saved=fs.readFileSync(await file.path(),'utf8')
await p.goto('about:blank')
await p.setContent(saved)
assert.deepEqual(await p.evaluate(()=>[actor().key,$('background').value,act]),['template@1.0','local-2',4])
console.log('Import, role switching, background images, project round-trip OK')
for(const index of [0,1,builtins]){
 const {xml,n,id,lag}=await p.evaluate(i=>{
  skin=i;act=10;t=0;pause(true);build();if(i<2)chooseStage('garden')
  let lag=0
  for(let f=0;f<frames[act];f+=5){
   $('drag').checked=false;const a=pose(f/30)
   $('drag').checked=true;const b=pose(f/30)
   for(const rod of ['stick0','stick1','stick2']){
    if(a[rod][0]!==b[rod][0]||a[rod][1]!==b[rod][1])throw Error('rod pin drift')
    lag=Math.max(lag,Math.abs(a[rod][2]-b[rod][2]))
   }
  }
  const xml=encode()
  if(/NaN|Infinity/.test(xml)||new DOMParser().parseFromString(xml,'image/svg+xml').querySelector('parsererror'))throw Error('Invalid XML')
  return {n:frames[act],xml,id:actor().key,lag}
 },index)
 assert(lag>1)
 const viewer=await b.newPage({offline:true})
 await viewer.setContent('<style>svg{width:900px}</style>'+xml)

 const error=await viewer.evaluate(n=>{
 const svg=document.querySelector('svg')
 svg.pauseAnimations()
 const matrix=id=>document.getElementById(id).getCTM()
 const origin=(m,y=0)=>new DOMPoint(0,y).matrixTransform(m)
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 let worst=0
 const feet={}
 const parts=[...new Set([...svg.querySelectorAll('animateTransform')].map(el=>el.parentNode.id))]
 const pins=[
   ['head',-19,-31,'jaw'],['farHand',0,0,'fist'],['torso',0,-55,'chest',0,-55],['torso',-16,-55,'belly'],
   ['torso',-19,-9,'thighL'],['torso',23,-9,'thighR'],
   ['chest',-3,-128,'head'],['chest',23,-104,'upper'],['chest',-29,-105,'far'],
   ['head',-13,-45,'eyes'],['head',-30,-43,'farEye'],['head',0,0,'knot'],
   ['eyes',-20,0,'lid'],['farEye',-20,0,'farLid'],
   ['upper',0,31,'fore'],['fore',-45,17,'palm'],['far',-30,46,'farHand'],
   ['knot',0,0,'stick0'],['farHand',0,0,'stick1'],['palm',0,0,'stick2']
 ]
 if(parts.includes('ribbon'))pins.push(['chest',29,-128,'ribbon'])
 for(let i=0;i<n;i++){
   svg.setCurrentTime(i/30)
   for(const id of parts){
     const m=matrix(id)
     const [sx,sy]=id.startsWith('stick')?[1,1.72]:id==='pool'?[1,1]:[1.54,1.54]
     worst=Math.max(worst,Math.abs(Math.hypot(m.a,m.b)-sx),
       Math.abs(Math.hypot(m.c,m.d)-sy),Math.abs(m.a*m.c+m.b*m.d),
       Math.abs(Math.abs(m.a*m.d-m.b*m.c)-sx*sy))
   }
   const at=(id,x=0,y=0)=>new DOMPoint(x,y).matrixTransform(matrix(id))
   for(const [parent,x,y,child,cx,cy] of pins){
     worst=Math.max(worst,gap(at(parent,x,y),at(child,cx,cy)))
   }
   for(const [side,u,v] of [['L',33,31],['R',39,36]]){
     const [a,b,k,f]=['thigh','shin','knee','foot'].map(id=>matrix(id+side))
     if(!i) feet[side]=f
     worst=Math.max(worst,gap(origin(a,u),origin(k)),gap(origin(b),origin(k)),
       gap(origin(b,v),origin(f)))
     if(i<192)worst=Math.max(worst,gap(origin(f),origin(feet[side])),gap(origin(f,20),origin(feet[side],20)))
   }
 }
 const check=(i,id)=>{svg.setCurrentTime(i/30);return matrix(id)}
 const off=n-561
 if(check(off+20,'footR').e>=check(off,'footR').e-70)throw Error('step')
 if(check(off+144+37,'head').a>=0)throw Error('turn')
 if(check(off+222+28,'footR').f>check(off,'footR').f-80)throw Error('jump')
 if(check(off+288+45,'torso').b<1.45)throw Error('fall')
 check(off+387+21,'palm')
 if(gap(origin(matrix('palm')),origin(matrix('fist')))>44)throw Error('salute')
 check(off+471+45,'head')
 if(Math.abs(matrix('jaw').b-matrix('head').b)<.4)throw Error('jaw')
 return worst
},n)
 console.log(id,n,'frames, max transform or pin error',error,'peak lag',lag)
 assert(error<.001)
 await viewer.close()
}
}finally{await b.close()}
})()
