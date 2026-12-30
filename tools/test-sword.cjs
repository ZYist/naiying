// Verify the exported SMIL as evaluated by Chromium, including the switch
// from palm to prop rod. Coordinates are in the original 1140 × 660 viewBox.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const dir='renders/sword/'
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
   await p.screenshot({path:dir+'player-'+width+'.png'})
   await p.selectOption('#duelRate','.25')
   await click('duelPlay')
   await p.waitForFunction(()=>+$('duelTime').value>181)
   await click('duelPlay')
   const [file]=await Promise.all([p.waitForEvent('download'),click('duelSave')])
   const data=fs.readFileSync(await file.path(),'utf8')
   assert(!/NaN|Infinity|<script|foreignObject|duel-guide/.test(data))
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
    if(shown('jian-fingers')!==grip||shown('jian-palm')!==grip||shown('prop-rod')!==flight||shown('equipment')!==(f<285))throw Error('Swap F'+f)
    if(grip){
     same('swordWrist',xy('jian',-11,-12),xy('naiying-palm'))
     same('swordGrip',xy('jian'),xy('jian-fingers'))
    }
    if(flight)same('propRod',xy('jian'),xy('prop-rod'))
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
   return {frames:N,fps:30,peak,events}
  },expected)
  // One incoming sliding frame at each contact, then a seven-frame hold.
  // The lifted sword slips past the staff end on the two outgoing frames.
  assert.deepEqual(report.events,expected.flatMap((_,i)=>i>=119&&i<=127||i>=165&&i<=183?[i]:[]))
  for(const first of [120,166]){
   for(let i=first+1;i<=first+6;i++)assert.deepEqual(expected[i],expected[first])
  }
  fs.writeFileSync(dir+'report.json',JSON.stringify(report,null,2))
  fs.writeFileSync(dir+'naiying-sword.svg',xml+'\n')
  console.log('Sword interaction OK',report)
 }finally{await b.close()}
})()
