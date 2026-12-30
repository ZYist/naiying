const {launch,exportProps,read,dir,ids,lead}=require('./props-common.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await launch()
 try{
  const report={clips:[],fps:30,casts:[],invalid:0}
  await exportProps(b)
  const p=await b.newPage({offline:true,viewport:{width:1140,height:660}})
  p.on('pageerror',e=>{throw e})
  // Inspect the browser's post-SMIL coordinates, independent of the JS rig.
  for(const [i,id] of ids.entries()){
   const src=read(dir+id+'-rods.svg')
   assert(!/NaN|Infinity|<script|<foreignObject/.test(src))
   await p.setContent('<style>body{margin:0}</style>'+src)
   const result=await p.evaluate(({id,lead})=>{
    const svg=document.querySelector('svg'),get=k=>document.getElementById('play-'+k)
    svg.pauseAnimations()
    const rods=Array.from(svg.querySelectorAll('[data-rod]'))
    const IDs=Array.from(svg.querySelectorAll('[id]'),n=>n.id)
    if(new Set(IDs).size!==IDs.length)throw Error('Duplicate IDs')
    const errors={},N=144,unit=(v)=>Math.hypot(...v),sub=(a,b)=>[a[0]-b[0],a[1]-b[1]]
    const at=(n,x=0,y=0)=>{
     const q=new DOMPoint(x,y).matrixTransform((typeof n==='string'?get(n):n).getCTM())
     return [q.x,q.y]
    }
    const visible=g=>+getComputedStyle(typeof g==='string'?get(g):g).opacity>.5
    const peak=(k,e,max=.01)=>{
     if(!Number.isFinite(e)||e>max)throw Error(id+' F'+f+' '+k+' '+e)
     errors[k]=Math.max(errors[k]||0,e)
    }
    const same=(k,a,b)=>peak(k,unit(sub(a,b)))
    const before=(a,b)=>get(a).compareDocumentPosition(get(b))&4
    if(!before('heels','object')||!before('object','fingers'))throw Error('Wrong grip layers')
    let f,minBadges=Infinity,prev={},apex=Infinity,held=[0,0],maxArc=0
    const players=id==='ball'?[lead,'naihua']:[lead]
    const beforeAfter=[]
    for(f=0;f<N;f++){
     svg.setCurrentTime(f/30)
     const badges=[]
     for(const g of rods){
      const role=g.dataset.rod,local=g.dataset.local.split(' ').map(Number),head=at(g)
      same('pin',at(document.getElementById(g.dataset.anchor),...local),head)
      const end=at(g,0,role==='weapon'?860:500)
      peak('length',Math.abs(unit(sub(end,head))-860))
      if(end[1]<=580)throw Error('Shaft too short')
      const trace=get('trace-'+g.id.slice(5))
      same('trace',at(trace),head)
      const badge=at(trace.parentNode.parentNode.lastElementChild)
      for(const b of badges)minBadges=Math.min(minBadges,unit(sub(b,badge)))
      badges.push(badge)
      if(role!=='weapon')continue
      const eye=get('object').querySelector('[data-eye="'+g.dataset.eye+'"]')
      same('eye',head,at(eye,+eye.getAttribute('cx'),+eye.getAttribute('cy')))
      if(f)peak('propStep',unit(sub(head,prev[g.id])),34)
      if(id==='tea'&&[19,120].includes(f))same('tableHandoff',head,prev[g.id])
      prev[g.id]=head
     }
     const m=get('object').getCTM()
     peak('rigidity',Math.abs(1-m.a*m.d+m.b*m.c))
     for(const [k,player] of players.entries()){
      const target=s=>player+'-'+s
      const closed=id==='tea'?f>=19&&f<120:id==='ball'?(k?f>=71:f<33):true
      if(closed)held[k]++
      for(const [from,x,y,to] of [['upper',0,31,'fore'],['fore',-45,17,'palm'],['head',0,0,'knot'],['thighL',0,33,'shinL'],['thighR',0,39,'shinR'],['shinL',0,31,'footL'],['shinR',0,36,'footR'],...(id==='spear'?[['reachUpper',0,35,'reachFore'],['reachFore',0,27,'farHand']]:[['far',-30,46,'farHand']])])
       same('hinges',at(target(from),x,y),at(target(to)))
      const offsets={fan:[[-12,-11]],tea:[[-29,4]],ball:[[-22,10]],spear:[[0,16],[0,13]]}
      offsets[id].forEach(([x,y],j)=>{
       const hand='hand'+k+'-'+j,actorHand=target(j?'farHand':'palm')
       if(visible(hand+'-front')!==closed||visible(hand+'-back')!==closed||visible(actorHand)===closed)throw Error('Wrong palm '+hand+' at '+f)
       if(closed){
        same('grip',at('object',108*j),at(hand+'-front'))
        same('wrist',at(actorHand),at(hand+'-front',x,y))
        same('heel',at(hand+'-back'),at(hand+'-front'))
       }
       if((id==='tea'&&[19,120].includes(f))||(id==='ball'&&f===(k?71:33))){
        same('swap',at(actorHand),at(hand+'-front',x,y))
        beforeAfter.push({f,player,closed,wrist:at(actorHand),rod:at('pole0')})
       }
      })
     }
     if(id==='fan'){
      const angle=node=>Math.atan2(node.getCTM().b,node.getCTM().a)
      const d=angle(get('leaf'))-angle(get('object')),arc=Math.atan2(Math.sin(d),Math.cos(d))
      maxArc=Math.max(maxArc,arc*180/Math.PI)
      if(arc<-.001||arc>1.729)throw Error('Out of range fan')
      for(const n of svg.querySelectorAll('[data-rib]')){
       same('sharedPivot',at(n),at('object'))
       peak('rib',Math.abs(Math.sin(angle(n)-angle(get('object'))-arc*(+n.dataset.rib)/9)))
      }
     }
     if(id==='tea'&&f>=57&&f<=85)same('lip',at('object',-36,-45),at(lead+'-head',-36,-31))
     if(id==='spear')peak('span',Math.abs(108-unit(sub(at('hand0-0-front'),at('hand0-1-front')))))
     if(id==='ball')apex=Math.min(apex,at('pole0')[1])
    }
    return {id,lead,frames:N,rods:rods.length,held,minBadges,errors,beforeAfter,...(id==='fan'?{maxArc}:id==='ball'?{apex}:{})}
   },{id,lead:lead[i]})
   console.log(id,result.rods,result.errors,result.minBadges)
   assert.equal(result.rods,[5,4,4,7][i])
   assert(result.minBadges>31)
   if(id==='fan')assert(Math.abs(result.maxArc-99)<.01)
   if(id==='ball')assert.deepEqual(result.held,[33,73])
   report.clips.push(result)
  }
  await p.goto('about:blank')
  await p.setContent(read('index.html'))
  await p.evaluate(()=>pause(true))
  const validation=await p.evaluate(()=>{
   const [a,b,c,d]=library.handProps
   const invalid=[
    a.replace('113 0','39 0'),a.replace('data-eye="guide"','data-eye="x"'),
    a.replace('data-rib="4"','data-rib="8"'),a.replace('spread="99"','spread="190"'),
    b.replace('support','wrap'),b.replace('26 -10','0 0'),b.replace('26 -10','28 -9'),
    c.replace('108 0','0 0'),c.replace('data-second-wrist','data-x'),
    d.replace('0 -35','0 -87'),d.replace('pivot','turn'),
    d.replace('<title>','<script/><title>'),d.replace('<path','<path onclick="x"'),
    b.replace('fill="#165050"','fill="url(external)"'),a.replace('data-grip','data-fake'),
    d.replace('data-mode="single-rod"','data-mode="dual-rod"'),c.replace('xmlns=','onload="a" xmlns=')
   ]
   return invalid.map(s=>{try{parseGripAsset(s);return false}catch(e){return true}})
  })
  assert(validation.every(Boolean),JSON.stringify(validation))
  report.invalid=validation.length
  const click=id=>p.click('#'+id)
  const download=async id=>{
   const [d]=await Promise.all([p.waitForEvent('download'),click(id)])
   return read(await d.path())
  }
  for(const width of [1280,390]){
   await p.setViewportSize({width,height:width===390?844:960})
   await click('openProps')
   if(!await p.evaluate(()=>$('holdRods').classList.contains('active')))await click('holdRods')
   await p.selectOption('#holdScope','all')
   for(const id of ids){
    await p.selectOption('#holdChoose',id)
    await p.click('#holdKeys button:nth-child(3)')
    const frame=await p.inputValue('#holdTime')
    await click('holdNext');await click('holdPrev')
    assert.equal(await p.inputValue('#holdTime'),frame)
    await p.selectOption('#holdCast',width===390?'naihua':'naiying')
    assert.equal(await p.inputValue('#holdTime'),frame)
    assert.equal(await p.evaluate(()=>$('holdStage').scrollWidth-$('holdStage').clientWidth),0)
    report.casts.push({id,width,frame,lead:await p.inputValue('#holdCast')})
    if(id==='fan'||id==='ball')await p.screenshot({path:dir+id+'-'+width+'.png'})
   }
   await click('holdZoom');await p.selectOption('#holdCut','heel')
   await p.selectOption('#holdScope','weapon')
   const proof=await download('holdProof'),clean=await download('holdOut')
   assert(proof.includes('play-inspection')&&proof.includes('play-holds'))
   assert(!/play-inspection|play-holds|NaN/.test(clean))
   assert(clean.includes('viewBox="0 0 1140 660"')&&!clean.includes('display="none" id="play-object"'))
   if(width===1280)assert.equal(clean,read(dir+'ball.svg'))
   await click('holdZoom')
   await click('holdClose')
   await p.waitForFunction(()=>!$('holdView').firstChild)
   assert(await p.evaluate(()=>!run))
  }
  await click('openProps')
  const upload=s=>p.setInputFiles('#holdIn',{name:'sample.svg',mimeType:'image/svg+xml',buffer:Buffer.from(s)})
  const sample=read('props/tea.svg').replace('data-id="tea"','data-id="tea2"').replace('青釉茶盏','红釉小盏').replaceAll('#15726a','#a83c19')
  await upload(sample.replace('data-wrist="-29 4"','data-wrist="10 0"'))
  await p.waitForFunction(()=>$('holdMessage').textContent.includes('失败'))
  assert.equal(await p.evaluate(()=>propLibrary.length),4)
  await upload(sample)
  await p.waitForFunction(()=>$('holdChoose').value==='tea2')
  assert.equal(await download('holdRaw'),sample)
  await click('holdClose')
  const html=await download('project')
  await p.goto('about:blank');await p.setContent(html)
  assert.equal(await p.evaluate(()=>propLibrary.at(-1).source),sample)
  await click('openProps');await p.selectOption('#holdChoose','tea2')
  assert.equal(await p.evaluate(()=>$('holdView').firstElementChild.dataset.id),'tea2')
  // A different cup changes both the wrist offset and actual pole, while
  // keeping the same action. Check the artwork supplied in the guide.
  const template=read('props/template.svg')
  await upload(template)
  await p.waitForFunction(()=>$('holdChoose').value==='cup-demo')
  await p.click('#holdKeys button:nth-child(4)')
  report.template=await p.evaluate(()=>{
   const at=(id,x=0,y=0)=>new DOMPoint(x,y).matrixTransform($('play-'+id).getScreenCTM())
   const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
   return {pin:gap(at('object',29,-11),at('pole0')),wrist:gap(at('object',-28,5),at('naiying-palm'))}
  })
  assert(Math.max(report.template.pin,report.template.wrist)<.01)
  report.roundTrip=true
  fs.writeFileSync(dir+'report.json',JSON.stringify(report,null,2))
  console.log('OK',report.casts.length,'casts,',report.invalid,'bad props, offline round-trip')
 }finally{await b.close()}
})()
