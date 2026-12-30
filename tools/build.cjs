const fs=require('node:fs'),path=require('node:path')
process.chdir(path.resolve(__dirname,'..'))
const read=f=>fs.readFileSync(f,'utf8')
const scripts=['tools/legs','tools/rig','stage/scenes','stage/paper','stage/controls',
 'workshop/laugh','workshop/library','workshop/rods','workshop/weapon-motion','workshop/scenery','workshop/arrange','workshop/motion','workshop/marks','workshop/showcase','workshop/sword','workshop/holds','workshop/prop-score','workshop/props','workshop/app']
const characters=JSON.parse(read('characters/catalog.json')).map(({id,version})=>{
 const svg=read('characters/'+id+'/'+version+'.svg')
 if(!svg.includes('data-id="'+id+'"')||!svg.includes('data-version="'+version+'"'))throw Error('Asset mismatch: '+id)
 return svg
})
const sets=JSON.parse(read('stage/catalog.json')).map(({id,version})=>{
 const svg=read('stage/'+id+'/'+version+'.svg')
 if(!svg.includes('data-id="'+id+'"')||!svg.includes('data-version="'+version+'"'))throw Error('Scene mismatch: '+id)
 return svg
})
const assets={handProps:['fan','tea','spear','ball'].map(id=>read('props/'+id+'.svg')),weapons:{jian:read('props/jian.svg'),staff:read('props/staff.svg')},sets,setCount:sets.length,layouts:{},stageSample:read('stage/template.svg'),studioVersion:require('../package.json').version,characters,sample:read('characters/template.svg'),backgrounds:[]}
fs.writeFileSync('index.html',read('workshop/base.html')
 .replaceAll('/*STUDIO_VERSION*/',assets.studioVersion)
 .replace('/*LICENSE*/',()=>read('LICENSE').trim())
 .replace('/*LIBRARY*/',()=>JSON.stringify(assets).replaceAll('<','\\u003c'))
 .replace('/*SCRIPT*/',()=>scripts.map(s=>read(s+'.js')).join('\n')))
