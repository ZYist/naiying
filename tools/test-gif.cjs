// Offline acceptance test. Parse the GIF blocks independently of the writer.
const assert=require('node:assert/strict'),fs=require('node:fs')
const {launch,read,ids}=require('./props-common.cjs')
const out='renders/gif/'
fs.mkdirSync(out,{recursive:true})
function inspect(buf,w,h,n,centiseconds){
 assert.equal(buf.subarray(0,6).toString(),'GIF89a')
 assert.equal(buf.readUInt16LE(6),w);assert.equal(buf.readUInt16LE(8),h)
 assert(buf.includes(Buffer.from('NETSCAPE2.0')))
 let i=13+768,frames=0,total=0
 function skip(){while(buf[i])i+=buf[i]+1;i++}
 while(i<buf.length-1){
  const marker=buf[i++]
  if(marker===33){
   if(buf[i++]===249)total+=buf.readUInt16LE(i+2)
   skip()
  }else{
   assert.equal(marker,44)
   assert.equal(buf.readUInt16LE(i+4),w)
   assert.equal(buf.readUInt16LE(i+6),h)
   i+=10;skip();frames++
  }
 }
 assert.equal(i,buf.length-1);assert.equal(buf[i],59)
 assert.deepEqual([frames,total],[n,centiseconds])
}
;(async()=>{
 const b=await launch()
 try{
  const p=await b.newPage({offline:true,viewport:{width:1290,height:900}})
  const errors=[]
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  await p.setContent(read('index.html'))
  // A fully painted background can disappear for just one frame. The
  // preceding opaque delta must clear before that transparent image.
  const mixed=await p.evaluate(async()=>{
   const red=new Uint8Array([240,30,30,255]),empty=new Uint8Array(4)
   const writer=gifWriter(1,1,gifPalette([red,empty]))
   for(const frame of [empty,red,red,empty,red])writer.add(frame,10)
   const data=new Uint8Array(await writer.finish().arrayBuffer()),controls=[]
   for(let i=781;i<data.length;i++)if(data[i]===33&&data[i+1]===249&&data[i+2]===4)controls.push(data[i+3])
   return controls
  })
  assert.deepEqual(mixed,[9,5,9,9,9])
  const click=id=>p.click('#'+id)
  const ready=()=>p.waitForFunction(()=>!$('gifMake').disabled&&!$('gifOptions').disabled)
  const make=async(file,...dims)=>{
   await ready();await click('gifMake')
   await p.waitForFunction(()=>!$('gifSave').disabled||$('gifStatus').textContent.includes('失败'),null,{timeout:90000})
   assert(!await p.isDisabled('#gifSave'),await p.textContent('#gifStatus'))
   await p.evaluate(()=>$('gifResult').decode())
   const [d]=await Promise.all([p.waitForEvent('download'),click('gifSave')])
   assert(d.suggestedFilename().endsWith('.gif'))
   await d.saveAs(out+file)
   inspect(fs.readFileSync(out+file),...dims)
  }
  await click('keyPose')
  const before=await p.evaluate(()=>[t,run,act,skin])
  await click('gifOpen');await ready()
  await p.fill('#gifText','笑不活了')
  await p.fill('#gifZoom','115')
  await p.fill('#gifScrub','0.7')
  await ready()
  await p.screenshot({path:out+'desktop.png'})
  await make('laugh.gif',320,320,81,540)
  await p.setViewportSize({width:390,height:844})
  await p.screenshot({path:out+'mobile.png'})
  assert(await p.evaluate(()=>$('gifDialog').scrollWidth<=$('gifDialog').clientWidth))
  await p.selectOption('#gifMode','square')
  await p.fill('#gifLength','0.5')
  await p.selectOption('#gifRate','20')
  await p.selectOption('#gifSize','240')
  await make('garden.gif',240,240,10,50)
  await click('gifClose')
  assert.deepEqual(await p.evaluate(()=>[t,run,act,skin]),before)
  await click('gifOpen');await ready();await click('gifMake');await click('gifMake')
  assert(await p.isDisabled('#gifSave'));assert.match(await p.textContent('#gifStatus'),/取消/)
  const svg=body=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100">'+body+'</svg>'
  const simple='<circle r="20" cy="50" fill="#ff6c26"><animate attributeName="cx" from="25" to="175" dur="400ms" repeatCount="indefinite"/></circle>'
  const upload=src=>p.setInputFiles('#gifFile',{name:'move.svg',mimeType:'image/svg+xml',buffer:Buffer.from(src)})
  for(const bad of ['<script>alert(1)</script>','<use href="https://example.invalid/#g"/>','<g onload="alert(1)"/>','<foreignObject/>','<animate attributeName="href" dur="2s" values="x;y"/>']){
   assert(await p.evaluate(s=>{try{gifSource(s);return false}catch{return true}},svg(simple+bad)))
  }
  await upload(svg('<rect width="10" height="10"/>'))
  await p.waitForFunction(()=>$('gifStatus').textContent.includes('动态 SVG'))
  await upload(svg(simple))
  await p.waitForFunction(()=>$('gifName').textContent.includes('move'))
  await ready()
  assert.equal(await p.inputValue('#gifMode'),'full')
  await make('move.gif',240,120,8,40)
  await click('gifReset');await ready()
  assert.equal(await p.inputValue('#gifMode'),'sticker')
  await click('gifClose')
  await p.setViewportSize({width:1140,height:850})
  for(const [open,gif,close] of [['openProps','holdGif','holdClose'],['openSword','duelGif','duelClose'],['openShow','showGif','dismiss']]){
   await click(open);await click(gif);await ready()
   assert.equal(await p.inputValue('#gifMode'),'full')
   await p.fill('#gifLength','0.3')
   await make(gif+'.gif',240,139,6,30)
   await click('gifClose');await click(close)
  }
  assert.deepEqual(errors,[])
  if(process.argv.includes('--examples')){
   fs.mkdirSync('examples',{recursive:true})
   for(const id of [...ids,'fan-rods'])fs.copyFileSync('renders/props/'+id+'.svg','examples/'+id+'.svg')
   fs.copyFileSync('renders/nine/naiying-sword.svg','examples/sword.svg')
   fs.copyFileSync(out+'laugh.gif','examples/laugh.gif')
  }
  console.log('GIF OK · 6 offline downloads, alpha, timing, mobile, cancellation, import checks and 3 theatres')
 }finally{await b.close()}
})()
