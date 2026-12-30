const assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs')
process.chdir(path.resolve(__dirname,'..'))
const {characters,sets,props,samples,read,weapons,handProps,svg}=require('./assets.cjs')
const {version}=require('../package.json'),lock=require('../package-lock.json')
const stages=require('./catalog.cjs')
assert.equal(version,lock.version)
assert.equal(version,lock.packages[''].version)
assert(read('README.md').startsWith('# 奶影工坊 v'+version+' '),'Update README version')
for(const type of ['studio','assets','project'])assert(read('README.md').includes('naiying-'+type+'-v'+version+'.zip'),'Update archive names')
assert(read('CHANGELOG.md').includes('## v'+version+' '),'Missing changelog entry')
assert(read('showcase.svg').split('>')[0].includes('data-studio-version="'+version+'"'),'Regenerate showcase.svg with npm run showcase')
const registry=read('ASSETS.md')
const home=read('README.md')
for(const file of ['showcase.svg','examples/laugh.gif',...['sword','fan-rods',...require('./props-common.cjs').ids].map(id=>'examples/'+id+'.svg')]){
 assert(home.includes(']('+file+')'),'Missing README preview '+file)
 if(file.endsWith('.svg'))assert(read(file).includes('<animateTransform'),'Static demo '+file)
}
for(const file of ['README.md','ASSETS.md','ACTIONS.md','CHANGELOG.md']){
 assert(!/\/(?:raw|blob|tree)\/(?:refs\/heads\/)?downloads?\//.test(read(file)),'Retired branch link in '+file)
}
assert(registry.includes('工坊 v'+version+'。'),'Update ASSETS version')
for(const {file} of [...characters,...sets,...props,...samples]){
 assert(registry.includes(']('+file+')'),'Unlisted asset '+file)
}
const allFiles=fs.readdirSync('props').filter(f=>f.endsWith('.svg')&&f!=='template.svg').sort()
assert.deepEqual(allFiles,props.map(p=>p.id+'.svg').sort(),'Unregistered prop or missing original')
for(const p of props)assert(['fold','serve','thrust','pass','duel'].includes(p.action),'Unknown action '+p.action)
assert.deepEqual(weapons.map(w=>w.id).sort(),['jian','staff'])
for(const id of require('./props-common.cjs').ids)assert(handProps.some(v=>v.id===id),'Missing film asset '+id)
for(const s of sets)assert(stages.some(t=>t.id===s.id&&t.name===s.name),'Unknown built-in stage '+s.id)
for(const {id} of stages){
 const file='stage/backdrops/'+id+'.svg'
 assert(read(file).split('>')[0].includes('data-scene="'+id+'"'),'Mismatched still '+file)
 for(const who of ['naiying','naihua'])assert(fs.statSync('stage/previews/'+who+'-'+id+'.jpg').size>0)
}
for(const {id} of characters){
 for(const file of fs.readdirSync('characters/'+id).filter(v=>v.endsWith('.svg'))){
  svg('characters/'+id+'/'+file,{id,version:file.slice(0,-4),rig:'naiying-1'})
 }
}
let count=0
function links(dir){
 for(const item of fs.readdirSync(dir,{withFileTypes:true})){
  const file=path.join(dir,item.name)
  if(item.isDirectory()){
   if(!['.git','node_modules','renders','dist'].includes(item.name))links(file)
  }else if(file.endsWith('.md')){
   const md=read(file).replace(/```[^]*?```/g,'')
   for(const [,url] of md.matchAll(/\]\(([^)\s]+)\)/g)){
    if(/^(https?:|mailto:|#)/i.test(url))continue
    const target=path.resolve(dir,decodeURIComponent(url.split('#')[0]))
    assert(target.startsWith(process.cwd()+path.sep)&&fs.existsSync(target),file+' → '+url)
    count++
   }
  }
 }
}
links('.')
console.log('Assets OK', {version,characters:characters.length,scenes:stages.length,layered:sets.length,props:props.length,templates:samples.length,localLinks:count})
