// Render from the same markers as the workshop's 看定格 button.
const fs=require('node:fs'),{chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
 try{
  const page=await browser.newPage({offline:true,viewport:{width:1230,height:900}})
  await page.setContent(fs.readFileSync('index.html','utf8'))
  const {sections,duo,beats,version,rate}=await page.evaluate(()=>{
   pause(true)
   chooseStage('silk')
   const still=(frame,box)=>{
    t=frame/fps;draw()
    const svg=$('stage').cloneNode(true)
    svg.setAttribute('viewBox',box())
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))
   }
   const sections=groups.map(([group,first,last])=>{
    const items=[]
    for(act=first;act<last;act++){
     skin=act%2?0:1
     build()
     const [f]=accents[act]
     const src=still(f,()=>{
      const [x]=rig(t).torso
      const centre=Math.min(525,Math.max(375,x+([6,14].includes(act)?85:0)))
      return [Math.round(centre)-281,act===5?8:act===29?38:63,562,527].join(' ')
     })
     items.push({name:names[act],src,frame:f,count:frames[act]})
    }
    return {group,items}
   })
   act=clips.findIndex(c=>c[1]==='laugh')
   const beats=[[21,'仰头大笑'],[68,'双手上提'],[88,'俯身扣腹'],[105,'睁眼回气']]
   const duo=['naiying','naihua'].map(id=>{
    skin=actors.findIndex(a=>a.id===id);build()
    const {name,version}=actor()
    return {name,version,images:beats.map(([f])=>still(f,()=>'236 81 450 512'))}
   })
   return {sections,duo,beats,rate:fps,version:library.studioVersion}
  })
  async function sheet(file,html,width,height){
   await page.setViewportSize({width,height})
   await page.setContent(`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>
    body{margin:0;padding:35px 45px;background:#241512;color:#ffdcab;font:600 26px/1.5 "Noto Serif CJK SC",serif}
    h1,h2,footer{display:flex;align-items:baseline;justify-content:space-between}
    h1{margin:0;font-size:48px}h2{margin:26px 0 14px;padding-top:12px;border-top:2px solid #945433;font-size:32px}
    div{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
    small{font:20px "Noto Sans CJK SC",sans-serif;color:#d9aa77}
    img{width:100%;display:block}footer{margin:6px}
    main{display:grid;grid-template-columns:136px repeat(4,1fr);gap:14px;align-items:center;text-align:center;border-top:2px solid #945433;margin-top:20px;padding-top:18px}
    main b{font-size:36px;letter-spacing:4px}main small{display:block;margin-top:3px;letter-spacing:1px}
    </style>${html}</html>`)
   await page.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.decode()));await document.fonts.ready})
   await page.screenshot({path:file,fullPage:true,quality:93})
  }
  const subtitles=['捧腹、掩口、笑倒','眼神、手势、起落','待机、移动、攻防','行当步法、亮相与翻身']
  const count=sections.reduce((n,s)=>n+s.items.length,0)
  const body=sections.map(({group,items},i)=>`<section><h2>0${i+1}　${group}<small>${subtitles[i]}</small></h2>
    <div>${items.map(({name,src,frame,count})=>`<article><img src="${src}"><footer>${name}<small>第 ${frame+1} 帧　/　${count} 帧</small></footer></article>`).join('')}</div></section>`).join('')
  await sheet('actions.jpg',`<h1>奶影工坊 · 动作图谱<small>v${version}　／　全 ${count} 式　　${rate} 帧每秒</small></h1>${body}`,1230,900)
  await sheet('laugh.jpg',`<h1>捧腹大笑<small>奶影工坊　／　同帧对照　　 ${rate} 帧每秒</small></h1>
   <main><span></span>${beats.map(([f,label])=>`<span>${label}<small>第 ${f+1} 帧 · ${(f/rate).toFixed(2)} 秒</small></span>`).join('')}
   ${duo.map(({name,version,images})=>`<b>${name}<small>v${version}</small></b>${images.map(src=>`<img src="${src}">`).join('')}`).join('')}</main>`,1480,780)
 }finally{await browser.close()}
})()
