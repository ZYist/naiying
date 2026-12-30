// Canonical paths for the offline build, the artist's catalog and the release.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8')
function svg(file,expected){
 const source=read(file)
 const tag=source.match(/<svg\b[^>]*>/)?.[0]
 assert(tag,'Missing svg root in '+file)
 const attr=Object.fromEntries([...tag.matchAll(/\bdata-([\w-]+)=(["'])(.*?)\2/g)].map(([,k,,v])=>[k,v]))
 for(const [k,v] of Object.entries(expected))assert.equal(attr[k],v,file+' · data-'+k)
 assert(attr.name?.trim(),'Missing name in '+file)
 return {...attr,file,source}
}
function catalog(dir){
 const list=JSON.parse(read(dir+'/catalog.json'))
 const seen=new Set()
 return list.map(({id,version,action})=>{
  assert(/^[a-z][a-z0-9_-]*$/.test(id)&&!seen.has(id),'Invalid or duplicate ID in '+dir+': '+id)
  seen.add(id)
  if(dir==='props'){
   assert(action&&typeof action==='string','Missing action for '+id)
   return svg('props/'+id+'.svg',{id,action,prop:'naiying-prop-3'})
  }
  assert(/^\d+\.\d+(\.\d+)?$/.test(version),'Invalid version for '+id)
  return svg(dir+'/'+id+'/'+version+'.svg',{id,version,...(dir==='stage'?{stage:'naiying-stage-1'}:{rig:'naiying-1'})})
 })
}
const characters=catalog('characters'),sets=catalog('stage'),props=catalog('props')
const handProps=props.filter(p=>p.action!=='duel')
const weapons=props.filter(p=>p.action==='duel')
const samples=[svg('characters/template.svg',{rig:'naiying-1'}),svg('stage/template.svg',{stage:'naiying-stage-1'}),svg('props/template.svg',{prop:'naiying-prop-3'})]
module.exports={characters,sets,props,handProps,weapons,samples,read,svg}
