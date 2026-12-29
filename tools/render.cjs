// Usage: node tools/render.cjs naiying garden > frames.mjpeg
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const {once}=require('node:events')
const [role='naiying',scene='garden']=process.argv.slice(2)
const opts={executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)}
;(async()=>{
 const b=await chromium.launch(opts)
 try{
  const p=await b.newPage({viewport:{width:900,height:660}})
  p.on('pageerror',e=>{throw e})
  await p.setContent(fs.readFileSync('index.html','utf8'))
  const {xml,n,folder}=await p.evaluate(([role,id])=>{
   pause(true);skin=actors.findIndex(a=>a.id===role)
   if(skin<0||!stageById(id))throw Error('Invalid role or stage')
   act=9;t=0;build();chooseStage(id)
   return {xml:encode(),n:frames[act],folder:actor().id+'-'+actor().version+'-'+id}
  },[role,scene])
  const out='renders/'+folder
  fs.mkdirSync(out,{recursive:true})
  fs.writeFileSync(out+'/six.svg',xml)
  await p.goto('about:blank')
  await p.setContent('<style>body{margin:0}svg{display:block;width:900px}</style>'+xml)
  await p.evaluate(()=>document.querySelector('svg').pauseAnimations())
  for(let i=0;i<n;i++){
   await p.evaluate(i=>{
    const svg=document.querySelector('svg')
    svg.setCurrentTime(i/30)
    if(i===165&&document.getElementById('head').getCTM().a>=0)throw Error('turn missing')
   },i)
   const data=await p.screenshot({type:'jpeg',quality:94})
   if(i%90===0)console.error(role,i,'/',n)
   if([24,164,183,250,329,428,516].includes(i))fs.writeFileSync(out+'/'+i+'.jpg',data)
   if(!process.stdout.write(data))await once(process.stdout,'drain')
  }
 }finally{await b.close()}
})()
