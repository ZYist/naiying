const fs=require('node:fs'),{chromium}=require('playwright')
const dir='renders/props/',ids=['fan','tea','spear','ball']
const samples=[[6,32,56,95,131],[4,19,42,70,122],[3,27,43,79,105],[0,33,52,71,103]]
const lead=['naiying','naihua','naiying','naiying']
const read=f=>fs.readFileSync(f,'utf8')
const launch=()=>chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
async function exportProps(b){
 fs.mkdirSync(dir,{recursive:true})
 const p=await b.newPage({offline:true})
 p.on('pageerror',e=>{throw e})
 await p.setContent(read('index.html'))
 for(const [i,id] of ids.entries()){
  const [clean,check]=await p.evaluate(([id,lead])=>{
   pause(true)
   const svg=makeShow(()=>composeProp(propLibrary.find(v=>v.id===id),lead))
   return [propExport(svg),propExport(svg,true)]
  },[id,lead[i]])
  fs.writeFileSync(dir+id+'.svg',clean)
  fs.writeFileSync(dir+id+'-rods.svg',check)
 }
 await p.close()
}
module.exports={ids,samples,lead,dir,read,launch,exportProps}
