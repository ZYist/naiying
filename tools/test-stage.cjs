const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
 try{
  const page=await browser.newPage({offline:true,viewport:{width:1440,height:1000}})
  page.setDefaultTimeout(15000)
  page.on('pageerror',e=>{throw e})
  await page.setContent(fs.readFileSync('index.html','utf8'))
  const check=fn=>page.evaluate(fn)
  const click=id=>page.click('#'+id)
  const download=async id=>{
   const [file]=await Promise.all([page.waitForEvent('download'),click(id)])
   return fs.readFileSync(await file.path(),'utf8')
  }
  const info=await check(()=>{
   pause(true);t=0;draw()
   const {spec}=setNow,src=spec.source
   if(validRodPins('dual-rod',[[12,20,40,640],[12,20,310,640]]))throw Error('Two rods share the same eye')
   for(const wrong of [src.replace('stage-mid','missing'),src.replace('data-pins','bad-pin'),src.replace('single-rod','dual-rod'),
    src.replace('href="#','href="https://'),src.replace('</svg>','<script>bad</script></svg>'),src.replace('data-kind','onclick'),
    src.replace('id="plum"','id="pavilion"'),src.replace('id="plum"','id="plum" transform="scale(1 3)"'),src.replace('data-keys="0','data-keys="1')]){
    let blocked=false
    try{parseSet(wrong)}catch{blocked=true}
    if(!blocked)throw Error('Malformed scene accepted')
   }
   const order=[...$('stage').querySelectorAll('g[id]')].map(el=>el.id)
   if(order.indexOf('set-stage-props-back')>=order.indexOf('puppet')||order.indexOf('set-stage-props-front')<=order.indexOf('puppet'))throw Error('z-order')
   if(new Set(order).size!==order.length)throw Error('duplicate IDs')
   return [spec.id,spec.pieces.length,setClock.length,spec.period]
  })
  assert.deepEqual(info,['garden',23,8,162])
  await click('deskButton')
  await click('propPoles')
  await click('setPins')
  // Move a prop by its actual painted hit area. Check the viewBox conversion.
  const centre=await check(()=>{
   const pt=new DOMPoint(258,236).matrixTransform($('stage').getScreenCTM())
   return [pt.x,pt.y,$('stage').getScreenCTM().a]
  })
  const [x,y,k]=centre
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x+k*45,y+k*20,{steps:3})
  await page.mouse.up()
  assert.deepEqual(await check(()=>setNow.settings.pieces.butterfly.pose),[45,20,0,1])
  await click('undoSet')
  assert.deepEqual(await check(()=>setNow.settings.pieces.butterfly.pose),[0,0,0,1])
  await click('weather')
  assert.equal(await check(()=>{
   const before=$('set-butterfly').firstElementChild.getAttribute('transform')
   t=1.4;draw()
   return before===$('set-butterfly').firstElementChild.getAttribute('transform')
  }),true)
  await click('weather')
  await click('hideItem')
  assert.equal(await check(()=>poles[0].node.getAttribute('opacity')),'0')
  await click('hideItem')
  await page.click('[data-band="mid"]')
  await check(()=>{
   for(const [i,v] of [[0,48],[1,9],[2,18],[3,119],[5,22]]){
    const input=$('setRange'+i)
    input.value=v;input.dispatchEvent(new Event('input'))
   }
  })
  const {xml,coords}=await check(()=>{
   const coords=[]
   for(let f=0;f<162;f++){
    t=f/30;draw()
    coords.push(propPoint(poles[0]))
   }
   return {xml:encode(),coords}
  })
  assert(!xml.includes('deskMarks')&&!/NaN|Infinity/.test(xml))
  const v=await browser.newPage({offline:true,viewport:{width:900,height:660}})
  await v.setContent('<style>body{margin:0}</style>'+xml)
  const report=await v.evaluate(coords=>{
   const svg=document.querySelector('svg')
   svg.pauseAnimations()
   const pole=svg.querySelector('[data-pole]'),butterfly=svg.querySelector('#set-butterfly > g')
   const lamp=document.querySelector('#set-lantern-0 > g')
   const at=(el,x,y)=>new DOMPoint(x,y).matrixTransform(el.getCTM())
   const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
   let error=0,scaleError=0
   const angles=new Set(),wings=new Set()
   for(let i=0;i<162;i++){
    svg.setCurrentTime(i/30)
    const p=at(pole,258,236),q=at(butterfly,258,236)
    error=Math.max(error,gap(p,q),gap(q,new DOMPoint(...coords[i])),gap(at(lamp,180,35),new DOMPoint(180,35)))
    const m=butterfly.getCTM()
    scaleError=Math.max(scaleError,Math.abs(Math.hypot(m.a,m.b)-1.19),Math.abs(Math.hypot(m.c,m.d)-1.19),Math.abs(m.a*m.c+m.b*m.d))
    angles.add(lamp.getCTM().b)
    const plates=[...butterfly.querySelector('[data-cuts] > g').children].map(el=>+getComputedStyle(el).opacity)
    if(plates[0]+plates[1]!==1)throw Error('wing plates')
    wings.add(plates[0])
   }
   return {error,scaleError,angles:angles.size,wings:wings.size}
  },coords)
  console.log('Edited scene vs. exported SVG, 162 frames',report)
  assert(report.error<.001&&report.scaleError<.0001&&report.angles>40&&report.wings===2)
  await v.close()
  const saved=await download('exportSet')
  await page.setInputFiles('#setFile',{name:'test.svg',mimeType:'image/svg+xml',buffer:Buffer.from(saved)})
  await page.waitForFunction(()=>setNow.id==='garden@1.0.1')
  assert.deepEqual(await check(()=>[setNow.settings.pieces.butterfly.pose,setNow.settings.hidden]),[[48,9,18,1.19],['mid']])
  await page.click('[data-band="mid"]')
  assert.equal(await check(()=>getComputedStyle($('set-stage-mid')).opacity),'1')
  await check(()=>chooseStage('garden'))
  const html=await download('project')
  await page.goto('about:blank')
  await page.setContent(html)
  assert.deepEqual(await check(()=>[setNow.settings.sticks,setNow.settings.tint,setNow.settings.hidden,stageById('garden@1.0.1').spec.pieces.length]),[true,22,['mid'],23])
  await click('deskButton')
  await page.setInputFiles('#setFile','stage/template.svg')
  await page.waitForFunction(()=>setNow.id==='spring@1.0')
  assert.equal(await check(()=>poles.length),2)
  for(const width of [390,1280]){
   await page.setViewportSize({width,height:860})
   assert(await check(()=>document.body.scrollWidth<=innerWidth))
  }
  console.log('Stage layers, editing, import, project restore and dual-rod template OK')
 }finally{await browser.close()}
})()
