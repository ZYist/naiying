const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const builtins=require('../characters/catalog.json').length
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
try{
const p=await b.newPage({offline:true})
p.setDefaultTimeout(7000)
p.on('pageerror',e=>{throw e})
await p.setContent(fs.readFileSync('index.html','utf8'))
const motionReport=await p.evaluate(()=>{
 pause(true)
 if(act!==9||names[act]!=='捧腹大笑')throw Error('opening clip')
 const seen=new Set()
 const groupsMenu=[...$('categories').children],buttons=[...$('actions').children]
 if(accents.length!==clips.length)throw Error('incomplete pose guide')
 for(const [index,[title,first,end]] of groups.entries()){
  groupsMenu[index].click()
  if(buttons.filter(b=>!b.hidden).length!==end-first+3)throw Error('group controls '+title)
  for(let i=first;i<end;i++){
   buttons[i].click();$('keyPose').click()
   if(buttons[i].hidden||run||act!==i||t*fps>=frames[i]||!$('cue').textContent)throw Error(names[i])
   seen.add(i)
  }
  buttons[clips.length+2+index].click()
  if(names[act]!==title+'连播'||playlists[act].length!==end-first)throw Error(title)
 }
 if(seen.size!==clips.length||playlists[clips.length].length!==clips.length-9)throw Error('missing clip')
 for(skin of [0,1]){
  build()
  const poseAt=(name,f)=>{act=names.indexOf(name);return rig(f/fps)}
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
  const base=poseAt('待机',0)
  for(let i=9;i<clips.length;i++){
   const name=names[i],start=poseAt(name,0),end=poseAt(name,frames[i]-1)
   for(const id of ['head','footL','footR','palm','farHand']){
    if(distance(start[id],base[id])>.2||distance(end[id],base[id])>1)throw Error(name+' loop '+id)
   }
  }
  for(let f=16;f<147;f++){
   const m=poseAt('捧腹大笑',f)
   if(!m.cupL[6]||!m.cupR[6]||m.smileHead[6]+m.laughHead[6]!==1)throw Error('missing swap')
   if(distance(m.belly,m.cupL)>65||distance(m.belly,m.cupR)>55)throw Error('grip lost '+f)
  }
  for(const [a,b] of [[16,21],[30,36],[46,53]]){
   const gap=f=>{const m=poseAt('拍手叫好',f);return distance(m.cupL,m.cupR)}
   if(gap(b)>44||gap(a)<gap(b)+22)throw Error('clap '+b)
  }
  const inverted=poseAt('翻跟头',30)
  if(poseAt('踢腿',24).footL[1]>base.footL[1]-75||inverted.head[1]-inverted.torso[1]<190)throw Error('leg or flip')
  if(poseAt('提脚回身',27).footR[4]>=0||!poseAt('出拳',37).nearFist[6])throw Error('switch')
  for(let f=22;f<=48;f++)if(distance(poseAt('扭身亮相',f).palm,poseAt('扭身亮相',21).palm)>.01)throw Error('pose drift')
 }
 skin=0;build();act=9;t=0;sync()
 return {actions:seen.size,duration:dur[clips.length+1]}
})
console.log('Action groups, markers, staggered hand and foot checks OK',motionReport)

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
  skin=i;act=clips.length+1;t=0;pause(true);build();if(i<2)chooseStage('garden')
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
 for(const [id,parent] of [['cupL','farHand'],['cupR','palm'],['nearFist','palm'],['laughHead','head'],['smileHead','head']]){
   if(parts.includes(id))pins.push([parent,0,0,id])
 }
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
 const off=192
 if(check(off+20,'footR').e>=check(off,'footR').e-70)throw Error('step')
 if(check(off+144+37,'head').a>=0)throw Error('turn')
 if(check(off+222+28,'footR').f>check(off,'footR').f-80)throw Error('jump')
 if(check(off+288+45,'torso').b<1.45)throw Error('fall')
 check(off+387+21,'palm')
 if(gap(origin(matrix('palm')),origin(matrix('fist')))>44)throw Error('salute')
 check(off+471+45,'head')
 if(Math.abs(matrix('jaw').b-matrix('head').b)<.4)throw Error('jaw')
 if(parts.includes('laughHead')){
   const visible=id=>+getComputedStyle(document.getElementById(id)).opacity>0
   check(753+21,'head')
   if(!visible('laughHead')||visible('head')||visible('jaw')||!visible('cupL')||!visible('cupR'))throw Error('laugh plates')
   const y=matrix('head').f
   if(check(753+62,'head').f<y+40)throw Error('missing fold')
   check(753+153,'head')
   if(!visible('head')||visible('laughHead')||visible('smileHead'))throw Error('head restore')
 }
 return worst
},n)
 console.log(id,n,'frames, max transform or pin error',error,'peak lag',lag)
 assert(error<.001)
 await viewer.close()
}
}finally{await b.close()}
})()
