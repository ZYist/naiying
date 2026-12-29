const fs=require('fs'),{chromium}=require('playwright')
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)})
try{let p=await b.newPage()
for(let f of process.argv.slice(2)){
 await p.setContent('<style>body{margin:0}svg{width:900px}</style>'+fs.readFileSync(f,'utf8'))
 const report=await p.evaluate(()=>{
 let svg=document.querySelector('svg');svg.pauseAnimations()
 const point=(id,y=0)=>new DOMPoint(0,y).matrixTransform(document.getElementById(id).getCTM())
 let result=['knot','farHand','palm'].map(id=>({id,maxDelta:0,min:1e4,max:0}))
 for(let i=0;i<192;i++){
 svg.setCurrentTime(i/30)
 result.forEach((x,n)=>{
 let a=point(x.id),b=point('stick'+n),c=point('stick'+n,500),l=Math.hypot(b.x-c.x,b.y-c.y)
 x.min=Math.min(x.min,l);x.max=Math.max(x.max,l);x.maxDelta=Math.max(x.maxDelta,Math.hypot(a.x-b.x,a.y-b.y))
 })
 }
 return result})
 console.log(f,report)
}
}finally{await b.close()}})()
