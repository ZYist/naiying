// Check all projected shafts in the clean SVG, after scrubbing the inspection overlay.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const dir='renders/eight/'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
 try{
  const p=await b.newPage({offline:true,viewport:{width:1140,height:850}})
  p.on('pageerror',e=>{throw e})
  const click=id=>p.click('#'+id)
  const check=fn=>p.evaluate(fn)
  await p.setContent(fs.readFileSync('index.html','utf8'))
  const expected=await check(()=>{
   pause(true)
   skin=1;act=7;t=1.2;mods[1]=6
   $('drag').checked=false;$('split').checked=true
   build();chooseStage('pond')
   return Array.from({length:duelLength},(_,f)=>weaponPose(f))
  })
  const failures=await check(()=>{
   const bad=[
    ()=>readHandProp('jian',library.weapons.jian.replace('single-rod','attached')),
    ()=>readHandProp('jian',library.weapons.jian.replace('data-pins','data-lost')),
    ()=>readHandProp('jian',library.weapons.jian.replace('-34 0 536','-33 0 536')),
    ()=>readHandProp('staff',library.weapons.staff.replace('-62 0 847','0 0 847').replace('cx="-62"','cx="0"')),
    ()=>readHandProp('staff',library.weapons.staff.replace('105 0','0 0')),
    ()=>readHandProp('jian',library.weapons.jian.replace('data-eye="key"','data-eye="lost"')),
    ()=>plateFromControls(staffPart,{head:[100,100]}),
    ()=>plateFromControls(jian,{head:[100,100],turn:[101,101]}),
    ()=>checkRodReach([15,10,170],860),
    ()=>plateFromControls(staffPart,{head:[100,100],turn:[108,100],wrist:[162,116]}),
    ()=>plateFromControls(staffPart,{head:[100,100],ground:[570,556],wrist:[162,116]}),
    ()=>{const a=Array.from({length:duelLength},(_,i)=>weaponPose(i));a[182].sword[0]+=1;checkEightRods(a)}
   ]
   return bad.map(test=>{try{test();return false}catch(e){return e.message.startsWith('操签')}})
  })
  assert(failures.every(Boolean),'bad rig accepted '+failures)
  console.log('Rejected',failures.length,'invalid rigs or handoffs')
  let xml
  for(const width of [1140,390]){
   await p.setViewportSize({width,height:844})
   await click('openSword')
   await p.click('#duelKeys button:nth-child(4)')
   assert.equal(await p.inputValue('#duelTime'),'181')
   await click('duelNext')
   assert.equal(await p.inputValue('#duelTime'),'182')
   await click('duelBack')
   assert.equal(await p.inputValue('#duelTime'),'181')
   await click('duelPins')
   assert(await check(()=>$('duel-guide').getAttribute('display')===($('duelPins').classList.contains('active')?'inline':'none')))
   assert(await check(()=>$('duel').scrollWidth<=$('duel').clientWidth+1))
   if(await check(()=>$('duelPins').classList.contains('active')))await click('duelPins')
   if(await check(()=>$('rodTools').hidden))await click('duelRods')
   await p.selectOption('#rodFilter','all')
   const evidence=await check(()=>{
    const svg=$('duelMovie').firstElementChild
    if($('duel').scrollWidth>$('duel').clientWidth+1)throw Error('Clipped controls')
    const copy=svg.cloneNode(true)
    copy.querySelector('#duel-guide').remove()
    return xmlText(copy)
   })
   if(width===1140)fs.writeFileSync(dir+'inspection.svg',evidence)
   await p.screenshot({path:dir+'player-'+width+'.png'})
   for(const [filter,n] of [['all',8],['main',2],['weapon',2],['hand',4],['staff',1],['jian',1]]){
    await p.selectOption('#rodFilter',filter)
    assert.equal(await check(()=>[...$('duel-inspection').children].filter(g=>getComputedStyle(g).display!=='none').length),n)
   }
   await p.click('#duelKeys button:nth-child(8)')
   assert.equal(await check(()=>$('rodCount').textContent),'高亮 0 / 在场 6')
   await p.click('#duelKeys button:nth-child(4)')
   await p.selectOption('#rodFilter','all')
   await p.selectOption('#duelRate','.25')
   await click('duelPlay')
   await p.waitForFunction(()=>+$('duelTime').value>181)
   await click('duelPlay')
   const [file]=await Promise.all([p.waitForEvent('download'),click('duelSave')])
   const data=fs.readFileSync(await file.path(),'utf8')
   assert(!/NaN|Infinity|<script|foreignObject|duel-guide|duel-inspection/.test(data))
   if(xml)assert(data===xml,'export depends on playback state or viewport')
   xml=data
   await click('duelClose')
   await p.waitForFunction(()=>!$('duelMovie').firstChild)
   assert(await check(()=>skin===1&&act===7&&t===1.2&&mods[1]===6&&!$('drag').checked&&$('split').checked&&$('background').value==='pond'&&!run))
  }
  await p.goto('about:blank')
  await p.setViewportSize({width:1140,height:660})
  await p.setContent('<style>body{margin:0}svg{display:block}</style>'+xml)
  const report=await p.evaluate(expected=>{
   const svg=document.querySelector('svg'),ids=[...svg.querySelectorAll('[id]')].map(n=>n.id)
   if(ids.length!==new Set(ids).size)throw Error('Duplicate IDs')
   svg.pauseAnimations()
   const el=id=>document.getElementById('duel-'+id)
   for(const [name,tool] of [['jian','jian'],['rear','staff'],['lead','staff']]){
    const before=(a,b)=>el(a).compareDocumentPosition(el(b))&4
    if(!before(name+'-palm',tool)||!before(tool,name+'-fingers')||!before(tool,'sheath'))throw Error('Layer order')
   }
   const peak={},events=[],N=expected.length
   const channels=[...svg.querySelectorAll('[data-rod]')]
   if(channels.length!==8||new Set(channels.map(r=>r.dataset.anchor)).size!==8)throw Error('Rod ownership')
   const counts={},last={},release=[]
   let f
   const xy=(name,x=0,y=0)=>{
    const p=new DOMPoint(x,y).matrixTransform(el(name).getCTM())
    return [p.x,p.y]
   }
   function metric(name,err,limit=.01){
    if(!Number.isFinite(err)||err>limit)throw Error(name+' '+err+' at F'+f)
    peak[name]=Math.max(peak[name]||0,err)
   }
   function same(name,a,b){metric(name,Math.hypot(a[0]-b[0],a[1]-b[1]))}
   const shown=id=>+getComputedStyle(el(id)).opacity>.5
   const cross=([a,b],[c,d])=>a*d-b*c
   for(f=0;f<N;f++){
    svg.setCurrentTime(f/30)
    const {grip,flight,locked,sword,staff}=expected[f]
    for(const [id,v] of [['jian',sword],['staff',staff]]){
     same('export',xy(id),v)
     const m=el(id).getCTM()
     metric('rigidity',Math.max(Math.abs(Math.hypot(m.a,m.b)-1),Math.abs(Math.hypot(m.c,m.d)-1)))
     metric('angle',Math.abs(Math.sin(v[2]*Math.PI/180)-m.b))
    }
    if(shown('jian-fingers')!==grip||shown('jian-palm')!==grip||shown('equipment')!==(f<285))throw Error('Swap F'+f)
    if(grip){
     same('swordWrist',xy('jian',-11,-12),xy('naiying-palm'))
     same('swordGrip',xy('jian'),xy('jian-fingers'))
    }
    const live=channels.filter(g=>+getComputedStyle(g).opacity>.5&&getComputedStyle(g).display!=='none')
    counts[live.length]=(counts[live.length]||0)+1
    if(live.length!==(f<285?8:6))throw Error('active rods at '+f)
    for(const g of live){
     const key=g.id.slice(5),anchor=g.dataset.anchor.slice(5)
     const [u,v]=g.dataset.local.split(' ').map(Number)
     const pt=xy(key),under=xy(key,0,g.dataset.rod==='weapon'?860:500)
     if(under[1]<=580)throw Error('Shaft too short '+key+' at '+f)
     same('mountedRod',xy(anchor,u,v),pt)
     if(g.dataset.rod!=='weapon')continue
     const m=g.getCTM()
     metric('shaftLength',Math.abs(Math.hypot(m.d,m.c)-1))
     const eye=el(anchor).querySelector('[data-eye="pole"]')
     same('eyelet',pt,xy(anchor,+eye.getAttribute('cx'),+eye.getAttribute('cy')))
     same('controller',expected[f].controls[anchor].head,pt)
     if(last[key]){
      const delta=Math.hypot(last[key][0]-pt[0],last[key][1]-pt[1])
      metric('maxHeadStep',delta,34)
      if(f===182)metric('releaseStep',delta,.001)
     }
     last[key]=pt
    }
    if(f<285){
     same('swordRod',xy('jian',-34),xy('jian-rod'))
     same('staffRod',xy('staff',-62),xy('staff-rod'))
     same('turnPin',xy('jian',-26),xy('turn-head',8))
     if(f>=181&&f<=183)release.push({f,grip,head:xy('jian-rod'),wrist:xy('rods0-stick2')})
    }
    if(f>=222&&f<285)same('plantedTip',xy('jian',184),[570,556])
    if(f<285){
     same('staffWrist',xy('staff',0,16),xy('naihua-palm'))
     same('staffWrist',xy('staff',105,16),xy('naihua-farHand'))
     same('staffGrip',xy('staff'),xy('rear-fingers'))
     same('staffGrip',xy('staff',105),xy('lead-fingers'))
     if(shown('naiying-palm')===grip||shown('naihua-palm')||shown('naihua-farHand'))throw Error('Double hand F'+f)
    }
    if(locked)same('contact',xy('jian',154),xy('staff',190))
    const d=[staff[0]-sword[0],staff[1]-sword[1]],unit=r=>[Math.cos(r*Math.PI/180),Math.sin(r*Math.PI/180)]
    const a=unit(sword[2]),b=unit(staff[2]),u=cross(d,b)/cross(a,b),v=cross(d,a)/cross(a,b)
    if(u>=-43&&u<=184&&v>=-99&&v<=241)events.push(f)
    for(const [i,id] of ['naiying-','naihua-'].entries()){
     for(const [key,x,y,next] of [
      ['upper',0,31,'fore'],['fore',-45,17,'palm'],['torso',0,-55,'chest'],['head',0,0,'knot'],
      ['thighL',0,33,'shinL'],['thighR',0,39,'shinR'],['shinL',0,31,'footL'],['shinR',0,36,'footR'],
      ['reachUpper',0,35,'reachFore'],shown(id+'reachFore')?['reachFore',0,27,'farHand']:['far',-30,46,'farHand']
     ])same('hinge',xy(id+key,x,y),xy(id+next,0,key==='torso'?-55:0))
     for(const [j,part] of ['knot','farHand','palm'].entries())same('actorRod',xy(id+part),xy('rods'+i+'-stick'+j))
    }
   }
   return {frames:N,fps:30,counts,peak,release,events}
  },expected)
  // One incoming sliding frame at each contact, then a seven-frame hold.
  // The lifted sword slips past the staff end on the three outgoing frames.
  assert.deepEqual(report.events,expected.flatMap((_,i)=>i>=119&&i<=127||i>=165&&i<=184?[i]:[]))
  for(const first of [120,166]){
   for(let i=first+1;i<=first+6;i++)assert.deepEqual(expected[i],expected[first])
  }
  assert.deepEqual(report.counts,{8:285,6:183})
  await p.setContent('<style>body{margin:0}svg{display:block}</style>'+fs.readFileSync(dir+'inspection.svg','utf8'))
  report.overlay=await p.evaluate(()=>{
   const svg=document.querySelector('svg')
   svg.pauseAnimations()
   const rods=[...svg.querySelectorAll('[data-rod]')]
   let worst=0,separation=Infinity
   for(let f=0;f<468;f++){
    svg.setCurrentTime(f/30)
    const badges=[]
    for(const rod of rods){
     const trace=document.getElementById('duel-trace-'+rod.id.slice(5))
     const track=trace.parentElement.parentElement
     if(getComputedStyle(track).opacity!==getComputedStyle(rod).opacity)throw Error('Trace lifetime')
     if(+getComputedStyle(track).opacity<.5)continue
     const a=trace.getCTM(),b=rod.getCTM()
     worst=Math.max(worst,Math.hypot(a.e-b.e,a.f-b.f),Math.abs(Math.atan2(a.c,a.d)-Math.atan2(b.c,b.d)))
     const x=track.lastElementChild.getCTM().e
     for(const other of badges)separation=Math.min(separation,Math.abs(x-other))
     badges.push(x)
    }
   }
   return {worst,separation}
  })
  assert(report.overlay.worst<.01&&report.overlay.separation>32)
  console.log('Overlay spacing',report.overlay.separation)
  fs.writeFileSync(dir+'report.json',JSON.stringify(report,null,2))
  fs.writeFileSync(dir+'naiying-sword.svg',xml+'\n')
  console.log('Sword interaction OK',report)
 }finally{await b.close()}
})()
