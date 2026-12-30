// The catalog works as a standalone offline file. Download URLs always hold
// the unmodified source bytes, even when a thumbnail shows an open fan.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {characters,sets,props,samples,read}=require('./assets.cjs')
const {version}=require('../package.json')
process.chdir(path.resolve(__dirname,'..'))
const dest='dist/'
const groups=['角色','道具','幕景','样板']
const labels={fold:'拈扇开屏',serve:'端茶轻啜',thrust:'架枪出锋',pass:'飞球传喜',duel:'奶影学剑'}
const uri=(s,type='svg+xml')=>'data:image/'+type+';base64,'+Buffer.from(s).toString('base64')
const assets=[],items=[]
function file(file,title,name=path.basename(file)){
 const bytes=fs.readFileSync(file)
 const index=assets.length
 assets.push({file,title,name,url:uri(bytes)})
 return index
}
function propThumb(p){
 let art=p.source
 if(p.joint==='fold'){
  const n=art.match(/data-rib="/g).length
  art=art.replace(/viewBox="[^"]+"/,'viewBox="-119 -143 238 160"')
   .replace(/(<svg[^>]*>)/,'$1<g transform="rotate('+(-90-p.spread/2)+')">').replace('</svg>','</g></svg>')
   .replace(/data-rib="(\d+)"/g,(_,i)=>'transform="rotate('+(+p.spread*i/(n-1))+')"')
   .replace('data-eye="guide"','transform="rotate('+p.spread+')"')
 }
 return uri(art)
}
for(const c of characters){
 const files=[file(c.file,'角色原件',c.id+'-v'+c.version+'.svg')]
 for(const v of fs.readdirSync('characters/'+c.id).filter(v=>v.endsWith('.svg')&&v!==c.version+'.svg').sort().reverse()){
  files.push(file('characters/'+c.id+'/'+v,'v'+v.slice(0,-4),c.id+'-v'+v))
 }
 items.push({group:0,id:c.id,title:c.name,info:(c.style==='folk'?'民俗雕花':'原色')+' · v'+c.version,files,
  thumb:uri(c.source.replace(/viewBox="[^"]+"/,'viewBox="277 13 350 628"'))})
}
for(const p of props)items.push({group:1,id:p.id,title:p.name,info:labels[p.action]+' · '+p.pins.split(';').length+' 签',
 files:[file(p.file,p.action==='duel'?'剧目原件':'道具原件')],thumb:propThumb(p)})
for(const {id,name} of require('./catalog.cjs')){
 const filePath='stage/backdrops/'+id+'.svg'
 const layered=sets.find(s=>s.id===id),files=[]
 if(layered)files.push(file(layered.file,'分层原件',id+'-v'+layered.version+'.svg'))
 files.push(file(filePath,'空台图',id+'-still.svg'))
 items.push({group:2,id,title:name,info:layered?'七层幕景 · v'+layered.version:'程序绘景 · 静态背景',files,thumb:assets[files.at(-1)].url})
}
samples.forEach((s,i)=>items.push({group:3,id:s.id,title:s.name,info:['导入角色','导入幕景','导入道具'][i],
 files:[file(s.file,'下载样板',['character','stage','prop'][i]+'-template.svg')],thumb:uri(s.source)}))
const library=JSON.stringify({assets,items,groups}).replaceAll('<','\\u003c')
const html=read('tools/asset-catalog.html').replaceAll('@@VERSION@@',version).replace('@@DATA@@',()=>library)
 .replace('@@LICENSE@@',()=>read('LICENSE').replaceAll('&','&amp;').replaceAll('<','&lt;'))
fs.mkdirSync(dest,{recursive:true})
fs.mkdirSync('renders/release',{recursive:true})
fs.writeFileSync(dest+'catalog.html',html)
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
 try{
  const p=await b.newPage({offline:true})
  p.on('pageerror',err=>{throw err})
  await p.setContent(html)
  await p.evaluate(async()=>{await Promise.all([...document.images].map(img=>img.decode()));await document.fonts.ready})
  assert.equal(await p.locator('a[download]').count(),assets.length)
  for(const [width,height] of [[1280,950],[390,844]]){
   await p.setViewportSize({width,height})
   await p.screenshot({path:'renders/release/catalog-'+width+'.png',fullPage:true})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await p.click('button[data-tab="2"]')
   assert.equal(await p.locator('article:visible').count(),items.filter(x=>x.group===2).length)
   await p.fill('input','garden')
   assert.equal(await p.locator('article:visible').count(),1)
   await p.fill('input','')
   await p.click('button[data-tab="-1"]')
  }
  for(const [i,a] of assets.entries()){
   // Chromium throttles large bursts of consecutive downloads.
   if(i&&i%8===0)await new Promise(resolve=>setTimeout(resolve,1100))
   const [download]=await Promise.all([p.waitForEvent('download',{timeout:6000}).catch(e=>{throw Error('Download failed: '+a.name,{cause:e})}),p.locator('[data-asset="'+i+'"]').click()])
   assert.equal(download.suggestedFilename(),a.name)
   assert(fs.readFileSync(await download.path()).equals(fs.readFileSync(a.file)),a.file)
  }
  console.log('Offline catalog OK',items.length,'cards,',assets.length,'verified SVG downloads')
 }finally{await b.close()}
})()
