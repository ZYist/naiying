const fs=require('fs'),{chromium}=require('playwright'),assert=require('assert')
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)})
try{
let p=await b.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>{throw e})
await p.setContent(fs.readFileSync('index.html','utf8'))
await p.click('#reset')
for(let [i,k] of [[4,'head'],[5,'far'],[6,'belly']]){
let before=await p.locator('#'+k).getAttribute('transform')
await p.locator('#m'+i).fill('7')
assert.notEqual(before,await p.locator('#'+k).getAttribute('transform'))
}
await p.click('#split');await p.click('#bones');await p.click('#split')
await p.click('summary')
await p.fill('#editor',JSON.stringify({skin:'原版奶蛙',action:'下蹲',offsets:[0,0,0,0]}));await p.click('#apply');assert.equal(await p.textContent('#info'),'已载入')
for(let file of ['blink','wave','squat','all']){
let svg=fs.readFileSync(file+'.svg','utf8')
assert(await p.evaluate(s=>!new DOMParser().parseFromString(s,'image/svg+xml').querySelector('parsererror'),svg))
}
console.log('controls + SVG OK')
}finally{await b.close()}})()
