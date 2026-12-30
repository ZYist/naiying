const {chromium}=require('playwright'),fs=require('fs')
// node tools/garden-review.cjs [path to the previous index.html]
const out='renders/garden/'
fs.mkdirSync(out,{recursive:true})
const read=file=>fs.readFileSync(file,'utf8')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1920,height:900}})
 const a=await b.newPage({offline:true})
 const art=(content,box='0 0 900 660')=>{
  const url='data:image/svg+xml;base64,'+Buffer.from(content.replace('viewBox="0 0 900 660"','viewBox="'+box+'"')).toString('base64')
  return '<img src="'+url+'">'
 }
 await a.setContent(process.argv[2]?read(process.argv[2]):require('node:child_process').execFileSync('git',['show','348f4e4:index.html'],{encoding:'utf8'}))
 const old=await a.evaluate(()=>{pause(true);act=9;t=.7;skin=0;build();sync();return new XMLSerializer().serializeToString($('stage'))})
 await a.goto('about:blank')
 await a.setContent(read('index.html'))
 const [fresh,layers]=await a.evaluate(()=>{
  pause(true);act=9;t=.7;skin=0;build();sync()
  const fresh=xmlText($('stage'))
  const sets=['sky','far','mid','ground','props-back','actor','props-front','front','everything']
  const layers=sets.map(key=>{
   setNow.settings.sticks=key==='props-front'
   setNow.settings.hidden=Object.keys(bands).filter(x=>x!==key&&key!=='everything')
   bare=key!=='actor'&&key!=='everything'
   t=1.6
   applySet();draw()
   const copy=$('stage').cloneNode(true)
   if(key!=='everything'){
    copy.querySelector('#glow').setAttribute('opacity','0')
    copy.querySelector('#scene').lastElementChild.setAttribute('opacity','.21')
   }
   return xmlText(copy)
  })
  return [fresh,layers]
 })

 const style=`*{box-sizing:border-box}body{background:radial-gradient(ellipse at 0 0,#4d271e,#261513 70%);color:#ffe0ae;margin:0;font-family:"Noto Serif CJK SC",serif;padding:36px 48px}
 img{display:block;width:100%;outline:1px solid #9e603a}
 header,footer,h3{display:flex;align-items:center;justify-content:space-between;gap:20px}
 header{padding:0 0 23px;border-bottom:2px solid #915433}
 h1{font-size:53px;letter-spacing:4px;margin:0;line-height:1.3;font-weight:700}
 header em{font-size:40px;background:#942f21;border-radius:4px;padding:1px 10px 4px;border:2px solid #c57b48;font-style:normal}
 section{display:grid;grid-template-columns:1fr 1fr;gap:26px}
 h3{font-size:31px;margin:24px 0 14px;letter-spacing:2px;line-height:1.4}
 small{margin-left:auto;color:#e6b782;font:24px/1.5 "Noto Sans CJK SC"}
 strong{color:#eda858;letter-spacing:1px;font:28px serif}
 .crop{margin:16px 0 0;display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
 .crop div{position:relative}
 .crop span{position:absolute;bottom:0;left:0;background:#301911e6;padding:5px 18px;font:22px/1.5 "Noto Sans CJK SC"}
 footer{border-top:1px solid #8b5035;margin-top:29px;padding-top:18px;font:23px "Noto Sans CJK SC";color:#edbf8d;letter-spacing:2px}
 .layers{grid-template-columns:repeat(3,1fr);gap:0 24px}
 .layers h3{justify-content:flex-start;gap:12px;font-size:30px}
 .layers small{font-size:22px;letter-spacing:0}
 .layers img{height:auto}
 `
 async function sheet(base,name,sub,body,info){
  await p.setContent(`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>${style}</style><body><header><em>影</em><h1>${name}</h1><small>${sub}</small></header>${body}<footer>奶影工坊　·　花园戏台<small>${info}</small></footer></body></html>`)
  await p.evaluate(async()=>{await Promise.all([...document.images].map(img=>img.decode()));await document.fonts.ready})
  await p.screenshot({path:out+base+'.jpg',quality:96,fullPage:true})
 }
 const crops=['36 151 208 182','640 192 239 209','650 417 190 166']
 const pair=[old,fresh].map((v,i)=>'<article><h3>'+(i?'新版　探梅':'原版　花园戏台')+'<small>'+(i?'分层样板  1.0':'工坊  1.2.1')+'</small></h3>'+art(v)+'<div class="crop">'+crops.map((box,j)=>'<div>'+art(v,box)+'<span>'+['梅枝','亭檐','花石'][j]+'</span></div>').join('')+'</div></article>').join('')
 await sheet('compare','花园戏台 · 同帧对照','奶影　／　捧腹大笑　／　第 22 帧　·　0.70 秒','<section>'+pair+'</section>','角色、动作、机位及速度一致')
 const legends=[['天幕','朝日、云气、归雁'],['远景','叠嶂、青岚、金波'],['中景','虬枝红梅与花亭'],['地面','台板与台沿'],['后置道具','花栏、悬灯、宫灯'],['影偶','奶影与三签'],['前置道具','探梅蝶与道具签'],['前景','牡丹、湖石、花楣'],['合成','定格第 49 帧']]
 const cards=legends.map(([name,sub],i)=>'<article><h3><strong>'+['01','02','03','04','05','◆','06','07','◆'][i]+'</strong>'+name+'<small>'+sub+'</small></h3>'+art(layers[i],'28 33 844 551')+'</article>').join('')
 await sheet('layers','花园戏台 · 逐层拆解','由后向前　／　七层幕景　／　23 件景物','<section class="layers">'+cards+'</section>','影偶位于两层道具之间，签杆独立显隐。拆解图统一衬以素绢。')
 }finally{await b.close()}
})()
