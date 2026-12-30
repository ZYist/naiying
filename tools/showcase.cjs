const fs=require('node:fs')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const path=require('node:path')
process.chdir(path.resolve(__dirname,'..'))
fs.mkdirSync('renders/showcase',{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
 try{
  const p=await b.newPage({offline:true,viewport:{width:1140,height:660}})
  p.on('pageerror',e=>{throw e})
  p.on('console',e=>{if(e.type()==='error')throw Error(e.text().slice(0,200))})
  await p.setContent(fs.readFileSync('index.html','utf8'))
  const {xml,duration}=await p.evaluate(()=>{
   pause(true)
   const show=makeShow()
   for(const a of actors.filter(a=>['naiying','naihua'].includes(a.id))){
    if(show.querySelector('#theatre-'+a.id)?.dataset.actor!==a.key)throw Error('Stale actor '+a.id)
   }
   const ids=[...show.querySelectorAll('[id]')].map(e=>e.id)
   if(ids.length!==new Set(ids).size)throw Error('duplicate ID')
   const actions=new Set(programme.flatMap(row=>row.slice(3).flat().map(c=>c[1])))
   if(stages.slice(0,6).some(s=>!programme.some(c=>c[0]===s.id))||clips.some(c=>!actions.has(c[1])))throw Error('incomplete programme')
   return {xml:new XMLSerializer().serializeToString(show),duration:seconds}
  })
  assert(!/NaN|Infinity|<script|foreignObject/.test(xml))
  fs.writeFileSync('showcase.svg',xml+'\n')
  console.log('showcase.svg',xml.length,'characters,',duration,'s')
  for(const width of [1240,390]){
   await p.setViewportSize({width,height:860})
   await p.evaluate(()=>{
    pause(true);skin=1;act=7;t=1.2;mods[1]=6
    $('drag').checked=false;$('split').checked=true
    build();chooseStage('pond')
   })
   await p.click('#openShow')
   await p.waitForSelector('#theatre[open] svg')
   await p.locator('#chapters button').nth(2).click()
   await p.waitForTimeout(180)
   await p.click('#showToggle')
   await p.screenshot({path:'renders/showcase/offline-'+width+'.jpg'})
   assert(await p.evaluate(()=>{
    const svg=$('screening').firstElementChild
    return svg.animationsPaused()&&svg.getCurrentTime()>8&&
      $('theatre').scrollWidth<=$('theatre').clientWidth&&document.body.scrollWidth<=innerWidth
   }))
   const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#saveShow')])
   assert.equal(fs.readFileSync(await dl.path(),'utf8'),xml)
   await p.click('#dismiss')
   assert.deepEqual(await p.evaluate(()=>[run,skin,act,t,mods[1],$('background').value,$('drag').checked,$('split').checked]),
    [false,1,7,1.2,6,'pond',false,true])
  }
  console.log('Desktop and mobile player, download and editor restore OK')
  await p.setViewportSize({width:1140,height:660})
  await p.goto('about:blank')
  await p.setContent('<style>body{margin:0}</style>'+xml)
  const report=await p.evaluate(()=>{
   const svg=document.querySelector('svg')
   svg.pauseAnimations()
   let count=0
   for(const el of svg.querySelectorAll('*')){
    for(const a of el.attributes){
     if(a.name==='href'||a.value.startsWith('url(#')){
      const id=a.value.replace(/^url\(#|^#|\)$/g,'')
      if(!document.getElementById(id))throw Error('Broken local reference: '+id)
      count++
     }
    }
   }
   return count
  })
  console.log(report,'local references resolved')
  const errors=await p.evaluate(duration=>{
   const svg=document.querySelector('svg')
   const joints=[
    ['head',-19,-31,'jaw'],['torso',0,-55,'chest',0,-55],['torso',-16,-55,'belly'],
    ['torso',-19,-9,'thighL'],['torso',23,-9,'thighR'],['chest',-3,-128,'head'],
    ['chest',23,-104,'upper'],['chest',-29,-105,'far'],['head',-13,-45,'eyes'],
    ['head',-30,-43,'farEye'],['head',0,0,'knot'],['eyes',-20,0,'lid'],['farEye',-20,0,'farLid'],
    ['upper',0,31,'fore'],['fore',-45,17,'palm'],['far',0,0,'reachUpper'],['reachUpper',0,35,'reachFore'],['farHand',0,0,'fist'],
    ['thighL',0,33,'kneeL'],['thighR',0,39,'kneeR'],['kneeL',0,0,'shinL'],['kneeR',0,0,'shinR'],
    ['shinL',0,31,'footL'],['shinR',0,36,'footR'],
    ['head',0,0,'joySky'],['palm',0,0,'wrapR'],['footR',0,0,'braceFoot'],['farHand',0,0,'wrapL'],['head',0,0,'laughHead'],['head',0,0,'smileHead'],['farHand',0,0,'cupL'],
    ['palm',0,0,'cupR'],['palm',0,0,'nearFist'],['knot',0,0,'stick0'],['farHand',0,0,'stick1'],['palm',0,0,'stick2']
   ]
   let worst=0,location=''
   for(let frame=0;frame<Math.round(duration*30);frame++){
    svg.setCurrentTime(frame/30)
    const active=[...svg.querySelectorAll('g[id$="-backdrop"]')].filter(node=>+getComputedStyle(node).opacity>.5)
    if(active.length!==1)throw Error('Wrong number of backdrops at '+frame)
    for(const [k,id] of ['naiying','naihua'].entries()){
     const point=(key,x=0,y=0)=>{
      const prefix=key.startsWith('stick')?'rods'+k:id
      return new DOMPoint(x,y).matrixTransform(document.getElementById('theatre-'+prefix+'-'+key).getCTM())
     }
     const reach=+getComputedStyle(document.getElementById('theatre-'+id+'-reachFore')).opacity
     const wrist=reach?['reachFore',0,27,'farHand']:['far',-30,46,'farHand']
     for(const [a,x,y,b,u,v] of joints.concat([wrist])){
      const p=point(a,x,y),q=point(b,u,v),gap=Math.hypot(p.x-q.x,p.y-q.y)
      if(gap>worst){worst=gap;location=[frame,id,a,b].join('/')}
     }
    }
   }
   return {worst,location}
  },duration)
  console.log('Pin test',errors)
  assert(errors.worst<.01)
  for(const t of [0,1.35,6,10.5,12,14.7,16.9,21.8,24.7,25.4,29.8,32.4,34.9,37,39.7,42,45,48.7,52]){
    await p.evaluate(t=>document.querySelector('svg').setCurrentTime(t),t)
    await p.screenshot({path:'renders/showcase/scene-'+t+'.jpg',quality:90})
  }
  // Exercise the image embedding path used by readmes, not just inline SVG.
  await p.setContent('<style>body{margin:0}</style><img alt="show">')
  await p.evaluate(async src=>{const img=document.images[0];img.src=src;await img.decode()},'data:image/svg+xml;base64,'+Buffer.from(xml).toString('base64'))
  const initial=await p.screenshot()
  await p.waitForTimeout(750)
  assert(!initial.equals(await p.screenshot()),'SVG image did not animate')
  console.log('SVG image playback OK')
 }finally{await b.close()}
})()
