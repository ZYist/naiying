const {chromium}=require('playwright'),fs=require('fs'),{once}=require('events')
// Stream the silent demo to FFmpeg. Also write two standalone SVGs.
const dir='renders/garden/'
fs.mkdirSync(dir,{recursive:true})
const c=(file,s)=>fs.writeFileSync(dir+file,s)
const css=`*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 14% 20%,#45231b,#241311 71%);color:#ffdda6;font-family:'Noto Serif CJK SC',serif}svg{display:block;width:100%;height:100%}
article{width:1920px;height:1080px;display:flex;align-items:center;padding:0 54px;gap:62px}
.stage{width:1330px;height:975.333px;flex-shrink:0;overflow:hidden;box-shadow:0 0 0 1px #9e5834,0 12px 42px #160a08}
aside{width:407px}
header{font:600 26px 'Noto Serif CJK SC';letter-spacing:6px;display:flex;align-items:center;gap:20px}
em{display:inline-block;font:700 36px 'Noto Serif CJK SC';font-style:normal;border:2px solid #edb679;border-radius:4px;background:#952f21;padding:0 10px 3px;letter-spacing:0;color:#ffd79c}
h1{font-size:72px;font-weight:700;letter-spacing:6px;margin:46px 0 36px;line-height:1.35}
h2{margin:0 0 17px;letter-spacing:4px;font-size:31px;color:#f5af63}
p,footer,li{font:28px/1.72 'Noto Sans CJK SC';color:#e8c5a0}
p{margin:0 0 32px}footer{border-top:1px solid #915033;padding-top:24px;margin-top:48px;color:#d3a57a;font-size:24px;letter-spacing:3px}
ol{padding:0;list-style:none;margin:0}li{margin:7px 0;line-height:1.6;display:flex;align-items:center;color:#bd9270}
li b{margin-right:20px;font-size:22px;letter-spacing:2px;font-family:serif}
li.on{color:#ffdda6}li.now{color:#ffbd68;font-weight:bold}li.now:after{content:'◆';margin-left:auto;font-size:20px}
.progress{height:3px;position:fixed;left:0;bottom:0;background:#f5ae5d}
`
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1920,height:1080}})
 p.on('pageerror',e=>{throw e})
 const read=s=>fs.readFileSync(s,'utf8')
 await p.setContent(read('index.html'))
 const [actor,rig]=await p.evaluate(()=>{
  pause(true);act=9;skin=0;t=0;build();sync()
  const actor=encode()
  setNow.settings.sticks=true
  bare=true;applySet();draw()
  return [actor,encode()]
 })
 c('garden-loop.svg',actor);c('butterfly-rod.svg',rig)
 const chapters=[
  [actor,'花园戏台','<h2>探梅</h2><p>奶影仰头，双手随腹片轻颤。<br>檐下灯笼慢半拍。<br>一只彩蝶从梅梢飞起。</p>','捧腹大笑　／　162 帧'],
  [actor,'逐层摆台','<ol>'+['天幕　朝日与归雁','远景　层山与水纹','中景　红梅与花亭','地面　台板与台沿','后置　花栏与宫灯','影偶　奶影与三签','前置　探梅蝶','前景　牡丹与湖石'].map((s,i)=>'<li><b>0'+(i+1)+'</b>'+s+'</li>').join('')+'</ol>','七层幕景　／　一副影偶'],
  [rig,'一签引蝶','<h2>操签与换片</h2><p>签头贴住蝶身，签尾回摆。两副翅片在同一个骨眼上轮换。</p><h2>悬灯与流苏</h2><p>灯笼绕挂点轻摆，流苏沿灯底的小轴跟着回荡。</p>','道具签可见　／　局部放大'],
  [read('showcase.svg'),'','','']
 ]
 const sizes=[162,162,162,147]
 for(let i=0;i<4;i++){
  const [src,title,desc,foot]=chapters[i]
  const html=i===3?'<div style="width:1865.45px;height:1080px;margin:auto">'+src+'</div>':
    '<article><div class="stage">'+src+'</div><aside><header><em>影</em>奶影工坊</header><h1>'+title+'</h1>'+desc+'<footer>'+foot+'</footer></aside></article><div class="progress"></div>'
  await p.setContent('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>'+css+'</style>'+html+'</html>')
  await p.evaluate(async i=>{
   const svg=window.movie=document.querySelector('svg')
   svg.pauseAnimations()
   if(i===2)svg.setAttribute('viewBox','13 12 480 352')
   if(i===1){
    window.parts=['sky','far','mid','ground','props-back','actor','props-front','front'].map(x=>x==='actor'?['pool','puppet','showThrough','canes'].map(k=>document.getElementById(k)):[document.getElementById('set-stage-'+x)])
   }
   await document.fonts.ready
  },i)
  for(let f=0;f<sizes[i];f++){
   await p.evaluate(([i,f])=>{
    movie.setCurrentTime((f+.15)/30)
    if(i!==3)document.querySelector('.progress').style.width=(f+1)/162*100+'%'
    if(i===1){
     const step=Math.floor(f/19)
     parts.forEach((list,k)=>list.forEach(n=>n.style.display=k<=step?'':'none'))
     document.querySelectorAll('li').forEach((n,k)=>n.className=k===step?'now':k<=step?'on':'')
    }
   },[i,f])
   if(f%60===0)console.error('Shot',i+1,'frame',f)
   const jpg=await p.screenshot({type:'jpeg',quality:94})
   if(!process.stdout.write(jpg))await once(process.stdout,'drain')
  }
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
