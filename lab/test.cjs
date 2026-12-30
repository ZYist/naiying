const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const lab=require('../workshop/weapon-motion'),dir='renders/rig-lab/'
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
 try{
  const p=await b.newPage({offline:true,viewport:{width:1360,height:940}})
  const errors=[];p.on('pageerror',e=>errors.push(e.message))
  await p.setContent(fs.readFileSync(dir+'index.html','utf8'))
  const input=await p.evaluate(()=>{seek(182);return source})
  const r=lab(input)
  assert.deepEqual([r.span,r.length,r.gripOffset],[61,218,34])
  const checks={trials:0,frames:0,maxSpanError:0,maxFloorError:0,maxTipError:0,minY:999,minExit:999,maxExit:0,maxHeadStep:0}
  const reports=[]
  for(const mode of ['fixed','free','pair'])for(const aim of [540,570,600])for(const duration of [34,40,46])for(const tune of [false,true])for(const bias of (mode==='pair'?[-3,0,3]:[0])){
   const t=r.run(mode,duration,aim,tune?r.train(mode,aim):0,bias)
   const impact=t.impact
   const row={mode,aim,duration,tune,bias,trim:t.trim,at:impact.at,frame:impact.f,turn:impact.turn,tip:impact.C,miss:impact.miss}
   reports.push(row);checks.trials++
   assert(Math.abs(impact.C[1]-556)<1e-6)
   assert(impact.at>182&&impact.at<=impact.f&&impact.at>impact.f-1)
   if(tune&&duration===40&&!bias)assert(Math.abs(impact.miss)<.01)
   if(mode==='pair'){
     assert(impact.turn<-225)
     assert(Math.abs(impact.miss-(218*bias/Math.hypot(61,bias)))<.00001)
   }
   const [before,after]=t.frames.slice(15,17)
   for(const key of ['A','B','C'])assert(r.distance(before[key],after[key])<1e-7)
   for(const [i,q] of t.frames.entries()){
    checks.frames++
    assert(q.f===166+i)
    const spanError=Math.abs(r.distance(q.A,q.B)-61)
    const tipError=Math.abs(r.distance(q.A,q.C)-218)
    checks.maxSpanError=Math.max(checks.maxSpanError,spanError)
    checks.maxTipError=Math.max(checks.maxTipError,tipError)
    assert(spanError<1e-6&&tipError<1e-6)
    if(mode==='fixed')assert(Math.abs((q.shaft-q.a)/r.deg-77)<1e-6)
    if(q.f<impact.f)assert(q.C[1]<556+1e-6)
    else{
      assert(r.distance(q.C,impact.C)<1e-6)
      checks.maxFloorError=Math.max(checks.maxFloorError,Math.abs(q.C[1]-556))
    }
    for(const v of [q.A,q.B,q.C]){
      assert(v.every(Number.isFinite))
      checks.minY=Math.min(checks.minY,v[1])
      assert(v[0]>50&&v[0]<1090&&v[1]>52&&v[1]<=556+1e-6)
    }
    if(i){
      const prev=t.frames[i-1]
      checks.maxHeadStep=Math.max(checks.maxHeadStep,r.distance(q.A,prev.A),mode==='pair'?r.distance(q.B,prev.B):0)
      assert(Math.abs(q.a-prev.a)<.6)
    }
    for(const [pt,a] of [[q.A,q.shaft],...(mode==='pair'?[[q.B,q.second]]:[])]){
      const x=pt[0]+(580-pt[1])/Math.tan(a)
      checks.minExit=Math.min(checks.minExit,x);checks.maxExit=Math.max(checks.maxExit,x)
      assert(x>=0&&x<=1140&&pt[1]+860*Math.sin(a)>580)
    }
   }
  }
  assert(checks.maxHeadStep<34)
  // Composed screen transforms, including nested puppet reflections, local
  // arm animation, staff grip covers, and the outward step after release.
  const measured=await p.evaluate(()=>{
   const max={A:0,B:0,C:0,staff:0,staffGrip:0,hand:0,body:0,control:0}, count=[]
   const atScreen=(g,x=0,y=0)=>new DOMPoint(x,y).matrixTransform(stage.getScreenCTM().inverse().multiply(g.getScreenCTM()))
   const diff=(k,v,w)=>{max[k]=Math.max(max[k],Math.hypot(v.x-w.x,v.y-w.y))}
   const box=v=>({x:v[0],y:v[1]})
   const pin=(k,el,x,y,target)=>diff(k,atScreen(el,x,y),target)
   let minY=1e5,maxY=0
   for(let i=0;i<3;i++){
    select(i)
    for(let n=first;n<=last;n++){
     paint(n)
     const q=at(trial,f)
     pin('A',jian,-34,0,atScreen(mainShaft))
     pin('B',jian,27,0,box(q.B))
     pin('C',jian,184,0,box(q.C))
     pin('control',mainShaft,0,0,box(q.A))
     if(i===2)pin('B',jian,27,0,atScreen(guardShaft))
     for(const el of rig.querySelectorAll('[data-anchor]')){
       pin('body',el,0,0,atScreen($(el.dataset.anchor)))
       const y=atScreen(el,0,500).y
       minY=Math.min(minY,y);maxY=Math.max(maxY,y)
     }
     pin('staff',$('duel-staff'),52.5,0,atScreen($('practice-staff')))
     for(const [k,u] of [['rear',0],['lead',105]]){
       pin('staffGrip',$('duel-staff'),u,0,atScreen($('duel-'+k+'-fingers')))
     }
     for(const id of ['palm','fingers']){
       const el=$('duel-jian-'+id)
       if((+getComputedStyle(el).opacity>.5)!==(f<182))throw Error('掌片状态错误 F'+n)
       if(f<182)pin('hand',jian,0,0,atScreen(el))
     }
     if(n===release)count.push([...rig.querySelectorAll('[data-anchor],#practice-staff,.primary,.secondary')].filter(g=>getComputedStyle(g).display!=='none').length)
    }
   }
   return {max,count,minY,maxY}
  })
  console.log({checks,measured})
  assert.deepEqual(measured.count,[8,8,9])
  assert(measured.minY>580)
  for(const [k,v] of Object.entries(measured.max))assert(v<.01,k+' gap '+v)
  for(const width of [360,390,768,1024,1440]){
   await p.setViewportSize({width,height:844})
   await p.click('#reset')
   await p.click('#modes button:last-child')
   await p.click('[data-key="182"]')
   await p.click('#back')
   assert.equal(await p.inputValue('#scrubber'),'181')
   await p.click('#next')
   assert.equal(await p.inputValue('#scrubber'),'182')
   await p.selectOption('#tune','1');await p.selectOption('#duration','34');await p.selectOption('#bias','3')
   await p.click('#cue button:last-child')
   assert.match(await p.innerText('#miss'),/10.7/)
   await p.click('#guide');await p.click('#trail')
   assert.equal(await p.locator('#guides').isVisible(),false)
   assert.equal(await p.locator('#tracks').isVisible(),false)
   const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
   assert(overflow<=1,'width '+width+' overflow '+overflow)
  }
  await p.click('#reset');await p.click('#loop')
  await p.click('#play')
  await p.waitForFunction(()=>f===last&&!running,null,{timeout:9000})
  assert.deepEqual(errors,[])
  const data={input,checks,measured,reports}
  fs.writeFileSync(dir+'checks.json',JSON.stringify(data,null,2))
  console.log('OK: 5 viewports, 288 stage frames,',reports.length,'stroke tests')
 }finally{await b.close()}
})()
