// Run after npm run build. With an ID, package just that character.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process'),{chromium}=require('playwright')
process.chdir(path.resolve(__dirname,'..'))
const roles=require('../characters/catalog.json').filter(c=>!process.argv[2]||c.id===process.argv[2])
assert(roles.length,'Unknown character ID')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
 try{
  const page=await browser.newPage({offline:true})
  await page.setContent(fs.readFileSync('index.html','utf8'))
  for(const {id,version} of roles){
   const key=id+'@'+version,base=id+'-v'+version
   const original=fs.readFileSync('characters/'+id+'/'+version+'.svg','utf8')
   const {name,source,preview}=await page.evaluate(key=>{
    pause(true)
    skin=actors.findIndex(a=>a.key===key)
    if(skin<0)throw Error('Rebuild index.html for '+key)
    act=clips.findIndex(c=>c[1]==='laugh')
    t=accents[act][0]/fps;build();chooseStage('garden')
    return {name:actor().name,source:actor().source,preview:encode()}
   },key)
   assert.equal(source,original,'Rebuild index.html for '+key)
   assert(preview.includes('data-actor="'+key+'"')&&preview.includes('animateTransform'))
   const folder='renders/'+base
   fs.mkdirSync(folder,{recursive:true})
   const files={
    [base+'.svg']:original,
    'laugh.svg':preview,
    'README.txt':[
     name+' v'+version+' · 奶影工坊角色包',
     '在奶影工坊中点「导入角色」，选择 '+base+'.svg。指令中的 actor 值为 '+key+'。',
     '用浏览器打开 laugh.svg，即可单独播放「捧腹大笑」。该文件只用于播放。',
     '工坊下载与角色规范见 https://github.com/ZYist/naiying',
     '项目为非官方二次创作，第三方角色与素材的权利归各自权利人所有。'
    ].join('\n')+'\n',
    LICENSE:fs.readFileSync('LICENSE')
   }
   for(const [file,data] of Object.entries(files))fs.writeFileSync(path.join(folder,file),data)
   // Writing the archive to stdout avoids retaining stale files from a previous build.
   const archive=execFileSync('zip',['-q','-9','-X','-',...Object.keys(files)],{cwd:folder,maxBuffer:16*1024*1024})
   fs.writeFileSync(folder+'.zip',archive)
   console.log(key,folder+'.zip')
  }
 }finally{await browser.close()}
})()
