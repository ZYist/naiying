const fs=require('fs'),{chromium}=require('playwright'),assert=require('assert')
;(async()=>{let b=await chromium.launch({executablePath:process.env.CHROME || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)})
try{let p=await b.newPage()
await p.setContent(fs.readFileSync('index.html','utf8'))
let data=await p.evaluate(()=>{
 pause(true);let d=0
 for(let i=0;i<192;i++){
 let x=i/30;$('drag').checked=true;let a=pose(x);$('drag').checked=false;let b=pose(x)
 for(let k of [0,1,2]){
 let u=a['stick'+k],v=b['stick'+k]
 if(u[0]!==v[0]||u[1]!==v[1])throw Error('pin')
 d=Math.max(d,Math.abs(u[2]-v[2]))
 }}
 $('anchors').checked=true;$('lighting').checked=false;draw()
 return [d,$('guides').querySelectorAll('text').length,$('soften').getAttribute('stdDeviation'),encode().includes('NaN')]
})
console.log(data);assert(data[0]>1&&data[1]===3&&Number(data[2])===0&&!data[3])
}finally{await b.close()}})()
