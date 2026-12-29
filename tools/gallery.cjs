const fs=require('node:fs'),{chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
 const backgrounds=new Map()
 try{
  fs.mkdirSync('stage/backdrops',{recursive:true})
  fs.mkdirSync('stage/previews',{recursive:true})
  for(const role of ['naiying','naihua']){
   const p=await b.newPage({viewport:{width:1240,height:1080}})
   p.on('pageerror',e=>{throw e})
   p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
   await p.setContent(fs.readFileSync('index.html','utf8'))
   await p.evaluate(role=>{pause(true);skin=actors.findIndex(a=>a.id===role);act=9;t=.7;build();sync()},role)
   const scenes=await p.evaluate(()=>stages.map(s=>s.id))
   for (const id of scenes){
    const data=await p.evaluate(id=>{
      const shots={garden:'laugh',temple:'willow',pond:'somersault',study:'giggle',pass:'kick',silk:'pose'}
      act=clips.findIndex(c=>c[1]===shots[id]);t=0;chooseStage(id)
      const xml=stageOnly()
      t=accents[act][0]/fps;draw()
      return xml
    },id)
    if(role==='naiying'){
     backgrounds.set(id,data)
     fs.writeFileSync('stage/backdrops/'+id+'.svg',data)
    }else assert(data===backgrounds.get(id),'Background mismatch: '+id)
    await p.locator('#stage').screenshot({path:'stage/previews/'+role+'-'+id+'.jpg',quality:85})
   }
   await p.close()
  }
  const page=await b.newPage({viewport:{width:1560,height:1000},deviceScaleFactor:1})
  const cards=require('./catalog.cjs').map(({id,name},i)=>{
    const role=i%2?'naihua':'naiying'
    const data=fs.readFileSync('stage/previews/'+role+'-'+id+'.jpg').toString('base64')
    return `<article><img src="data:image/jpeg;base64,${data}"><footer><span>0${i+1}　${name}</span><small>${i%2?'奶花':'奶影'}</small></footer></article>`
  }).join('')
  await page.setContent(`<html lang="zh-CN"><meta charset="utf-8"><style>
  body{background:#241512;color:#ffda9e;margin:0;padding:34px 36px 18px;font:600 25px/1.5 "Noto Serif CJK SC",serif}
  header,footer{display:flex;align-items:center;justify-content:space-between}
  header{font-size:38px;margin:0 0 25px}small{font:20px "Noto Sans CJK SC",sans-serif;color:#dfb687;letter-spacing:3px}
  main{display:grid;grid-template-columns:repeat(3,1fr);gap:18px 24px}
  img{width:100%;display:block}footer{margin:9px 3px 2px}
  </style><header>奶影戏 · 六景图录<small>奶影　／　奶花　　 SVG 影窗</small></header>
  <main>${cards}</main></html>`)
  await page.screenshot({path:'stage/gallery.jpg',fullPage:true,quality:94})
 }finally{await b.close()}
})()
