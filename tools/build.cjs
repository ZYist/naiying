const fs=require('node:fs'),path=require('node:path')
process.chdir(path.resolve(__dirname,'..'))
const read=f=>fs.readFileSync(f,'utf8')
const scripts=['tools/legs','tools/rig','stage/scenes','stage/paper','stage/controls',
 'workshop/laugh','workshop/library','workshop/rods','workshop/weapon-motion','workshop/scenery','workshop/arrange','workshop/motion','workshop/marks','workshop/showcase','workshop/sword','workshop/holds','workshop/prop-score','workshop/props','workshop/gif-writer','workshop/gif-source','workshop/gif','workshop/app']
const {characters,sets,handProps,weapons,samples}=require('./assets.cjs')
const sources=items=>items.map(v=>v.source)
const assets={
 handProps:sources(handProps),weapons:Object.fromEntries(weapons.map(w=>[w.id,w.source])),
 sets:sources(sets),setCount:sets.length,layouts:{},stageSample:samples[1].source,
 studioVersion:require('../package.json').version,characters:sources(characters),sample:samples[0].source,backgrounds:[]
}
const html=read('workshop/base.html')
 .replaceAll('/*STUDIO_VERSION*/',assets.studioVersion)
 .replace('/*LICENSE*/',()=>read('LICENSE').trim())
 .replace('/*LIBRARY*/',()=>JSON.stringify(assets).replaceAll('<','\\u003c'))
 .replace('/*SCRIPT*/',()=>scripts.map(s=>read(s+'.js')).join('\n'))
if(process.argv.includes('--check')){
 if(html!==read('index.html'))throw Error('index.html 与源码不一致，请运行 npm run build')
}else fs.writeFileSync('index.html',html)
