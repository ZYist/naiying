// Borrow the workshop's own joint, hand swap, control rods and garden layers.
// Keep the new apparatus in an independent, self-contained test stand.
const fs=require('node:fs'),{chromium}=require('playwright')
const out='renders/rig-lab/'
const read=p=>fs.readFileSync(p,'utf8')
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
 try{
  const page=await browser.newPage({offline:true})
  page.on('pageerror',e=>{throw e})
  await page.setContent(read('index.html'))
  const {svg,drawing,input}=await page.evaluate(()=>{
   pause(true)
   const root=makeShow(composeSword)
   const get=id=>root.querySelector('#duel-'+id)
   const n=filmKit(1),first=166,release=182,last=261
   const part=get('jian'),bar=get('staff'),rods=get('shafts')
   // The lab does not use any sword pose, key, joint or lane from the old
   // flight. Only the last held pose is duplicated at the handoff.
   const initial=Array.from({length:release-first+1},(_,i)=>weaponPose(Math.min(release-1,first+i)).sword)
   const guard=Array.from(part.querySelectorAll('circle')).find(c=>c.getAttribute('fill')==='#21534a')
   const input={initial,gripOffset:-jian.socket[0],span:+guard.getAttribute('cx')-jian.socket[0],length:jian.tip[0]-jian.socket[0]}
   get('inspection').remove();get('guide').remove()
   get('jian-rod').remove();get('staff-rod').remove()
   part.querySelectorAll('animateTransform, [data-eye="key"]').forEach(el=>el.remove())
   part.removeAttribute('data-joint');part.removeAttribute('transform')
   // Staff shaft under the gold diamond between the two fixed grip wraps.
   const middle=staffSpacing/2
   const boss=n.group(bar,{transform:'translate('+(middle-staffPart.socket[0])+' 0)'})
   for(const eye of bar.querySelectorAll(':scope > circle'))boss.append(eye)
   const cane=n.group(rods,{id:'practice-staff',stroke:'#361c15','stroke-linecap':'round'})
   n.element(cane,'path',{d:'M0 0V860','stroke-width':4.4})
   n.element(cane,'path',{d:'M-.7 0V860','stroke-width':1.2,stroke:'#ac6747'})
   const staffTrack=Array.from({length:duelLength},(_,i)=>rodPoint(weaponPose(i).staff,middle))
   const kit=filmKit(duelLength/fps)
   kit.movePart(cane,staffTrack.map((p,i)=>[...p,rodAngle(p,[843,580],Array.from({length:10},(_,j)=>staffTrack[Math.max(i-1-j,0)]),.48),1,1,0]))
   // Step apart as a unit once the blades clear. Keep hands, body rods,
   // staff, wraps and staff rod in the same translated local frame.
   const mounts=[rods.nextElementSibling.children,rods.children]
   const companions=[[mounts[0][0],mounts[1][0]],[mounts[0][1],mounts[1][1],cane,bar,
    ...['rear-palm','rear-fingers','lead-palm','lead-fingers'].map(get)]]
   companions.forEach((members,i)=>{
    for(const member of members){
      const mount=document.createElementNS(xmlNS,'g')
      mount.setAttribute('class',i?'move-right':'move-left')
      member.replaceWith(mount);mount.append(member)
    }
   })
   // The scabbard remains on the fixed set behind the player.
   const rack=get('rack')
   rack.setAttribute('transform','translate(-70 0)')
   rods.before(rack)
   const board=get('overstage').nextElementSibling.nextElementSibling
   board.querySelectorAll('text').forEach(c=>{if(+c.getAttribute('x')===570)c.remove()})
   n.element(board,'text',{id:'caption',x:570,y:634,'font-size':26,'letter-spacing':3})
   root.querySelector('title').textContent='奶影学剑 · 三式试签'
   root.querySelector('desc').textContent='同一幕挑剑。比较固定签、活动签和双签带动兵器的运动。'
   // Trim only discrete animations. Keep the original clock and all constant
   // transforms, including additive scale and rotations of nested parts.
   for(const a of root.querySelectorAll('animate,animateTransform')){
    const times=a.getAttribute('keyTimes')
    if(!times||a.getAttribute('dur')!==duelLength/fps+'s'||a.getAttribute('calcMode')!=='discrete')continue
    const T=times.split(';').map(v=>Math.round(+v*duelLength)), V=a.getAttribute('values').split(';')
    const lo=Math.max(0,T.findLastIndex(x=>x<=first)), hi=T.findLastIndex(x=>x<=last)
    const t=T.slice(lo,hi+1).map((k,i)=>i?(k-.045)/duelLength:0)
    a.setAttribute('keyTimes',t.map(k=>+k.toFixed(6)).join(';'))
    a.setAttribute('values',V.slice(lo,hi+1).join(';'))
   }
   const drawing=part.innerHTML
   part.replaceChildren(n.element(document.createElementNS(xmlNS,'g'),'use',{href:'#steel'}))
   root.id='theatre'
   return {svg:root.outerHTML,drawing,input}
  })
  const assets={SCENE:svg,BLADE:drawing,DATA:JSON.stringify(input),SCRIPT:read('lab/rig.js')+'\n'+read('lab/view.js'),CSS:read('lab/style.css'),LICENSE:read('LICENSE')}
  const html=read('lab/page.html').replace(/@@([A-Z]+)@@/g,(_,k)=>assets[k])
  fs.writeFileSync(out+'index.html',html)
  console.log('Compiled',html.length,'characters')
 }finally{await browser.close()}
})()
