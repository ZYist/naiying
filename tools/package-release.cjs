// Run through npm run release. Stage only explicitly selected sources and
// freshly tested exports. Never put the entire renders/ directory in an archive.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {execFileSync,spawnSync}=require('node:child_process'),{createHash}=require('node:crypto')
const {version}=require('../package.json')
const {read}=require('./assets.cjs')
const {ids}=require('./props-common.cjs')
process.chdir(path.resolve(__dirname,'..'))
const dist=path.resolve('dist'),root=fs.mkdtempSync(path.join(dist,'.stage-'))
const products=['index.html','catalog.html']
const title='奶影工坊 v'+version
const license='工坊与文档采用 MIT 许可，分发时请保留 LICENSE。第三方角色与素材的权利归各自权利人所有。'
const url='https://github.com/ZYist/naiying'
const instructions='用 Chrome 或 Edge 打开 index.html 即可排戏。可断网使用。\n打开 catalog.html 浏览原件。下载 SVG 后，在工坊的对应类别导入。\n「保存工坊」保留可编辑的 HTML，「导出动态 SVG」用于观看。点「SVG 转 GIF」可制作透明表情或截取最长 8 秒的片段。'
const catalog=read('dist/catalog.html')
assert(catalog.includes(title),'Generate the current catalog with npm run catalog')
const {assets,items}=JSON.parse(catalog.match(/<script type="application\/json" id="data">(.+?)<\/script>/s)[1])
const originals=assets.map(a=>a.file)
assert.equal(originals.length,new Set(originals).size)
for(const {file,url} of assets){
 assert(/^(characters|props|stage)\/[\w./-]+\.svg$/.test(file)&&!file.includes('..'))
 assert(fs.readFileSync(file).equals(Buffer.from(url.split(',')[1],'base64')),'Stale catalog: '+file)
}
const sourceFiles=['.gitignore','.github/pull_request_template.md','LICENSE','index.html','README.md','ASSETS.md',
 'CHANGELOG.md','ACTIONS.md','CONTRIBUTING.md','package.json','package-lock.json','showcase.svg',
 'actions.jpg','laugh.jpg','comparison.jpg']
const tracked=fs.existsSync('.git')?new Set(execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0')):null
for(const dir of ['tools','workshop','lab','characters','stage','props','examples']){
 for(const file of fs.readdirSync(dir,{recursive:true}).sort()){
  const name=dir+'/'+file
  if(!/^[a-zA-Z0-9_][\w./-]*\.(js|cjs|sh|html|css|json|md|jpg|svg|gif)$/.test(file))continue
  if(tracked&&!tracked.has(name))continue
  sourceFiles.push(name)
 }
}
for(const file of [...originals,'tools/package-release.cjs','tools/asset-catalog.html']){
 assert(sourceFiles.includes(file),'Missing release source, check git add: '+file)
}
for(const file of [...ids,'fan-rods','sword','laugh']){
 const name='examples/'+file+(file==='laugh'?'.gif':'.svg')
 assert(sourceFiles.includes(name),'Missing example '+name)
}
const exportsList=['props/report.json','nine/report.json','nine/naiying-sword.svg','nine/inspection.svg',
 'nine/trial-fixed.svg','nine/trial-free.svg','nine/trial-pair.svg','rig-lab/index.html','rig-lab/accuracy.png',
 'rig-lab/checks.json',...ids.flatMap(id=>['props/'+id+'.svg','props/'+id+'-rods.svg'])].map(s=>'renders/'+s)
assert.deepEqual(JSON.parse(read('renders/props/report.json')).clips.map(c=>c.id),ids)
assert(JSON.parse(read('renders/nine/report.json')).counts['9']>0)
assert(JSON.parse(read('renders/rig-lab/checks.json')).reports.length)
function stage(file,bytes){
 const target=path.join(root,file)
 assert(target.startsWith(root+path.sep)&&bytes.length>0,'Invalid release entry: '+file)
 fs.mkdirSync(path.dirname(target),{recursive:true})
 fs.writeFileSync(target,bytes)
}
function archive(kind,files,guide){
 stage('START.txt',[title,guide,license,url,''].join('\n\n'))
 const list=['START.txt','catalog.html',...files].sort()
 const name='naiying-'+kind+'-v'+version+'.zip'
 const bytes=execFileSync('zip',['-q','-X','-9','-',...list],{cwd:root,maxBuffer:64*1024*1024})
 const target=path.join(dist,name)
 fs.writeFileSync(target,bytes)
 execFileSync('unzip',['-tq',target])
 assert.deepEqual(execFileSync('unzip',['-Z1',target],{encoding:'utf8'}).trim().split('\n'),list)
 for(const entry of ['catalog.html','index.html'].filter(f=>list.includes(f))){
  assert(execFileSync('unzip',['-p',target,entry],{maxBuffer:bytes.length*16}).equals(fs.readFileSync(path.join(root,entry))))
 }
 products.push(name)
 console.log('Verified',name,list.length,'files,',bytes.length,'bytes')
}
try{
 for(const file of [...sourceFiles,...exportsList]){
  assert(fs.lstatSync(file).isFile(),'Invalid file '+file)
  stage(file,fs.readFileSync(file))
 }
 stage('catalog.html',catalog)
 fs.copyFileSync('index.html',path.join(dist,'index.html'))
 archive('studio',['index.html','LICENSE'],instructions)
 const entries=items.flatMap(item=>item.files.map(i=>item.title+' · '+assets[i].title+'　'+assets[i].file))
 // Keep local links in the small art pack. Identify source-only destinations
 // by their project paths, so the docs never link to files absent from the ZIP.
 const formats=['characters','stage','props'].map(dir=>dir+'/FORMAT.md')
 for(const file of formats)stage(file,read(file).replace(/\[([^\]]+)\]\(\.\.\/((?:workshop|lab|tools)\/[^)]+|index\.html)\)/g,'$1（见工程包 `$2`）'))
 archive('assets',['LICENSE',...originals,...formats,...['characters','stage','props'].map(dir=>dir+'/catalog.json')],
  '打开 catalog.html 可以预览和下载。各类原件的编辑规则见其目录内的 FORMAT.md。\n剑、棍供《奶影学剑》使用。空台图用作静态背景，分层花园用「导入幕景」。\n\n'+entries.join('\n'))
 // Include the eight-rod baseline so an unpacked project can recreate the comparison without Git.
 const baseline='reference/eight.html'
 for(const file of formats)stage(file,read(file))
 const rev='3c4368d34804565a7c407a07be60be354b0ca4dc:index.html'
 const old=tracked?spawnSync('git',['show',rev]):null
 const html=old?.status===0?old.stdout:fs.existsSync(baseline)?fs.readFileSync(baseline):null
 if(html){
  stage(baseline,html)
  exportsList.push(baseline)
 }else console.warn('Eight-rod comparison omitted. For the historical comparison, provide '+baseline+' or fetch '+rev)
 archive('project',[...sourceFiles,...exportsList],instructions+'\n\n资产路径见 ASSETS.md，开发流程见 CONTRIBUTING.md。\n打开 showcase.svg 看双人展演。renders/props/ 为四件小戏，renders/nine/ 为学剑，renders/rig-lab/index.html 为试签页。\n工程包不含依赖、Git 历史和旧版 MP4。')
 const digest=file=>createHash('sha256').update(fs.readFileSync(path.join(dist,file))).digest('hex')
 fs.writeFileSync(path.join(dist,'SHA256SUMS'),products.map(f=>digest(f)+'  '+f+'\n').join(''))
}finally{
 fs.rmSync(root,{recursive:true,force:true})
}
