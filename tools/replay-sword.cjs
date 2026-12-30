// An enlarged technical replay. Repeat each sampled frame four times.
// The coloured annotations are absent from the performance export.
const {chromium}=require('playwright'),fs=require('node:fs'),{once}=require('node:events'),{spawn}=require('node:child_process')
const dir='renders/sword/'
const chapters=[
 [109,'迎剑','奶花双腕分握棍身。两根手签跟着腕点，棍身没有额外的签。'],
 [120,'架住','剑压棍，前后分明。两件兵器锁在同一个交点，停住七帧。'],
 [127,'撤剑','奶影收腕，奶花转棍。两手在棍上的距离保持不变。'],
 [156,'再来','奶影蓄势再劈。留意缠柄始终压在掌底和前指之间。'],
 [166,'挑起','先顿住，再上挑。红点沿着两件兵器共同的轨迹抬升。'],
 [182,'换签','握掌换成摊掌。腕上仍有原手签，朱红道具签接管剑柄。'],
 [197,'翻转','剑已离手。签头始终扣着剑柄，签尾稍慢一拍。'],
 [222,'落定','剑尖钉在台口。独立签撤下，整把剑绕剑尖轻摆。']
]
const css=`*{box-sizing:border-box}body{margin:0;width:1920px;height:1080px;background:radial-gradient(ellipse at 12% 15%,#4a231d,#21100f 82%);color:#ffe3ab;font-family:'Noto Serif CJK SC',serif;padding:56px 64px 0}
header{display:flex;align-items:center;gap:32px;font:600 36px/1.4 'Noto Serif CJK SC';letter-spacing:5px}
header span{color:#f5bc6d;font-size:27px}header i{flex:1;height:1px;background:#bd8049}
main{display:flex;align-items:center;gap:60px;margin-top:48px}
svg{width:1292px;height:820px;flex-shrink:0;box-shadow:0 0 0 2px #dfa360,0 14px 50px #150908}
aside{flex:1}
#frame{letter-spacing:2px;color:#ecae61;font:32px monospace}
h1{font-size:86px;line-height:1.15;margin:20px 0 34px;letter-spacing:6px}
p{font:32px/1.75 'Noto Sans CJK SC';color:#ffe3c1;margin:0;min-height:224px;word-break:normal}
ul{padding:30px 0 0;border-top:1px solid #965e38;list-style:none;margin:0}
li{font:27px/1.96 'Noto Sans CJK SC';color:#e6c197}li::before{content:'';display:inline-block;width:17px;height:17px;border-radius:50%;background:var(--color);margin-right:18px}
footer{margin-top:39px;height:4px;background:#6c4028}#bar{background:#f7af52;height:100%}`
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
 const enc=spawn('ffmpeg',['-loglevel','error','-f','image2pipe','-framerate','15/2','-vcodec','mjpeg','-i','-',
  '-an','-vf','fps=30,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
  '-c:v','libx264','-crf','15','-threads','3','-preset','veryfast','-movflags','+faststart','-y',dir+'slow-motion.mp4'],{stdio:['pipe','inherit','inherit']})
 const finished=once(enc,'close')
 try{
  const p=await browser.newPage({offline:true,viewport:{width:1920,height:1080}})
  p.on('pageerror',e=>{throw e})
  await p.setContent(fs.readFileSync('index.html','utf8'))
  const xml=await p.evaluate(()=>{
   const svg=makeShow(composeSword)
   svg.setAttribute('viewBox','158 56 824 523')
   svg.querySelector('#duel-guide').setAttribute('display','inline')
   svg.querySelector('#duel-prop-rod').setAttribute('stroke','#b52114')
   return xmlText(svg)
  })
  await p.goto('about:blank')
  await p.setContent(`<!doctype html><meta charset="utf-8"><style>${css}</style>
  <header>奶影学剑 <span>兵器交锋与换签</span><i></i><span>四分之一速　／　奶影工坊</span></header>
  <main>${xml}<aside><div id="frame"></div><h1></h1><p></p><ul>
  <li style="--color:#49f4df">肩、肘与腕的骨眼</li><li style="--color:#ffba29">剑柄与棍身握位</li>
  <li style="--color:#e73325">剑棍交点</li><li style="--color:#b52114">脱手后的独立签</li></ul></aside></main>
  <footer><div id="bar"></div></footer>`)
  await p.evaluate(()=>document.querySelector('svg').pauseAnimations())
  const list=Array.from({length:134},(_,i)=>i+109).filter(f=>f<=136||f>=156)
  for(const [i,f] of list.entries()){
   await p.evaluate(async({f,line,progress})=>{
    const q=s=>document.querySelector(s)
    q('svg').setCurrentTime(f/30)
    q('#frame').textContent='F'+f+'  /  '+(f/30).toFixed(2)+' s'
    q('h1').textContent=line[1]
    q('p').textContent=line[2]
    q('#bar').style.width=progress+'%'
    await document.fonts.ready
   },{f,line:chapters.findLast(([start])=>f>=start),progress:100*(i+1)/list.length})
   const data=await p.screenshot({type:'jpeg',quality:96})
   if(!enc.stdin.write(data))await once(enc.stdin,'drain')
   if([120,181,182,197,222].includes(f))fs.writeFileSync(dir+'slow-'+f+'.jpg',data)
  }
 }finally{
  enc.stdin.end()
  await browser.close()
 }
 if((await finished)[0])throw Error('FFmpeg encoding failed')
 console.log('Saved '+dir+'slow-motion.mp4')
})()
