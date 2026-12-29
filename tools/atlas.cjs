// Render from the same markers as the workshop's 看定格 button.
const fs=require('node:fs'),{chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
 try{
  const page=await browser.newPage({offline:true,viewport:{width:1230,height:900}})
  await page.setContent(fs.readFileSync('index.html','utf8'))
  const sections=await page.evaluate(()=>{
   pause(true)
   chooseStage('silk')
   return groups.filter(([,first])=>first>0).map(([group,first,last])=>{
    const items=[]
    for(act=first;act<last;act++){
     skin=act%2?0:1
     build()
     const [f]=accents[act]
     t=f/fps;draw()
     const still=$('stage').cloneNode(true)
     const [x]=rig(t).torso
     const centre=Math.min(608,Math.max(292,x+(act===14?65:0)))
     still.setAttribute('viewBox',[Math.round(centre)-281,55,562,527].join(' '))
     const src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(still))
     items.push({name:names[act],src,frame:f,count:frames[act]})
    }
    return {group,items}
   })
  })
  const subtitles=['捧腹、掩口、笑倒','待机、移动、攻防','行当步法、亮相与翻身']
  const body=sections.map(({group,items},i)=>`<section><h2>0${i+1}　${group}<small>${subtitles[i]}</small></h2>
    <div>${items.map(({name,src,frame,count})=>`<article><img src="${src}"><footer>${name}<small>第 ${frame+1} 帧　/　${count} 帧</small></footer></article>`).join('')}</div></section>`).join('')
  await page.setContent(`<!doctype html><html lang="zh"><meta charset="utf-8"><style>
   body{margin:0;padding:35px 45px;background:#241512;color:#ffdcab;font:600 26px/1.5 "Noto Serif CJK SC",serif}
   h1,h2,footer{display:flex;align-items:baseline;justify-content:space-between}
   h1{margin:0;font-size:48px}h2{margin:26px 0 14px;padding-top:12px;border-top:2px solid #945433;font-size:32px}
   div{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
   small{font:20px "Noto Sans CJK SC",sans-serif;color:#d9aa77}
   img{width:100%;display:block}footer{margin:6px}
   </style><h1>奶影工坊 · 动作图谱<small>v1.2　／　新增 21 式　　30 帧每秒</small></h1>${body}</html>`)
  await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
  await page.screenshot({path:'actions.jpg',fullPage:true,quality:92})
 }finally{await browser.close()}
})()
