const fs=require('node:fs'),path=require('node:path'),stages=require('./catalog.cjs')
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')
const choices=stages.map(({id,name})=>`<button data-id="${id}">${name}</button>`).join('')
const cards=[
 ['naiying','奶影','黄身白肚，轻装登场。留意挥手亮相时，三根操纵杆怎样回摆。'],
 ['naihua','奶花','红袖、石绿护腕、团花镂空。打开拆解视图，细看皮片上的刀纹。']
].map(([role,name,caption])=>`<article data-role="${role}">
<a href="styles/${role}/index.html"><img src="stage/previews/${role}-${stages[0].id}.jpg" alt="${name}挥手亮相" width="900" style="aspect-ratio:15/11"></a>
<div class="row"><h2>${name} <small>v${read('styles/'+role+'/VERSION').trim()}</small></h2><a class="open" href="styles/${role}/index.html">进入戏台 →</a></div>
<p>${caption}</p></article>`).join('\n')
fs.writeFileSync(path.join(__dirname,'../index.html'),read('tools/home.html').replace('{{choices}}',choices).replace('{{cards}}',cards))
