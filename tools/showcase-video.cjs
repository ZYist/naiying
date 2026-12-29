// Render the exact README file, one sample per frame.
const fs=require('node:fs'),{chromium}=require('playwright')
const {once}=require('node:events')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
 try{
  const page=await browser.newPage({viewport:{width:1140,height:660},offline:true})
  await page.setContent('<style>body{margin:0}svg{display:block}</style>'+fs.readFileSync('showcase.svg','utf8'))
  const frames=await page.evaluate(()=>{
   const svg=document.querySelector('svg')
   svg.pauseAnimations()
   return Math.round(svg.querySelector('animate').getSimpleDuration()*30)
  })
  for(let f=0;f<frames;f++){
   await page.evaluate(i=>document.querySelector('svg').setCurrentTime(i/30),f)
   const data=await page.screenshot({type:'jpeg',quality:94})
   if(!process.stdout.write(data))await once(process.stdout,'drain')
   if(!(f%180))console.error(f,'/',frames)
  }
 }finally{await browser.close()}
})()
