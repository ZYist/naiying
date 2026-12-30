// An enlarged technical replay. Repeat each sampled frame four times.
// The coloured annotations are absent from the performance export.
const {chromium}=require('playwright'),fs=require('node:fs'),{once}=require('node:events'),{spawn}=require('node:child_process')
const dir='renders/eight/'
const chapters=[
 [109,'八签同台','两副影偶各有一根主签、两根手签。剑和棍各有一根兵器签。'],
 [120,'架住','剑签在尾环，棍签在后手之外的铜箍。两件兵器停住七帧。'],
 [156,'再来','奶影近手的手签在腕上，剑签在尾环。两处铆眼各走各的轨迹。'],
 [171,'上挑','棍签带动棍尾，两根手签配合。留意奶影的腕钉和剑尾环。'],
 [182,'松手','腕签随张掌退开，原剑签留在尾环。前后两帧，签头位置不变。'],
 [193,'翻转','剑签带着原来的尾环走。转头上的定向销控制剑身方向。'],
 [222,'定尖','剑尖落在台口，剑签仍在尾环上，带动剑柄绕尖轻摆。'],
 [285,'撤签','暗场时剑、棍和各自的签一同撤下。两副影偶仍由六根签操纵。']
]
const css=`*{box-sizing:border-box}body{margin:0;width:1920px;height:1080px;background:radial-gradient(ellipse at 12% 15%,#4a231d,#21100f 82%);color:#ffe3ab;font-family:'Noto Serif CJK SC',serif;padding:56px 64px 0}
header{display:flex;align-items:center;gap:32px;font:600 36px/1.4 'Noto Serif CJK SC';letter-spacing:5px}
header span{color:#f5bc6d;font-size:27px}header i{flex:1;height:1px;background:#bd8049}
main{display:flex;align-items:center;gap:60px;margin-top:64px}
svg{width:1292px;height:780px;flex-shrink:0;box-shadow:0 0 0 2px #dfa360,0 14px 50px #150908}
aside{flex:1}
#frame{letter-spacing:2px;color:#ecae61;font:32px monospace}
h1{font-size:86px;line-height:1.15;margin:20px 0 34px;letter-spacing:6px}
p{font:32px/1.75 'Noto Sans CJK SC';color:#ffe3c1;margin:0;min-height:224px;word-break:normal}
ul{padding:30px 0 0;border-top:1px solid #965e38;list-style:none;margin:0}
li{font:27px/1.96 'Noto Sans CJK SC';color:#e6c197}li::before{content:'';display:inline-block;width:17px;height:17px;border-radius:50%;background:var(--color);margin-right:18px}
footer{margin-top:56px;height:4px;background:#6c4028}#bar{background:#f7af52;height:100%}`
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
 const enc=spawn('ffmpeg',['-loglevel','error','-f','image2pipe','-framerate','15/2','-vcodec','mjpeg','-i','-',
  '-an','-vf','fps=30,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
  '-c:v','libx264','-crf','15','-threads','3','-preset','veryfast','-movflags','+faststart','-y',dir+'slow-motion.mp4'],{stdio:['pipe','inherit','inherit']})
 const finished=once(enc,'close')
 try{
  const p=await browser.newPage({offline:true,viewport:{width:1920,height:1080}})
  p.on('pageerror',e=>{throw e})
  const xml=fs.readFileSync(dir+'inspection.svg','utf8')
  await p.setContent(`<!doctype html><meta charset="utf-8"><style>${css}</style>
  <header>奶影学剑 <span>八签拆解</span><i></i><span>四分之一速　／　奶影工坊</span></header>
  <main>${xml}<aside><div id="frame"></div><h1></h1><p></p><ul>
  <li style="--color:#ffbe39">主签　·　颈部骨眼</li><li style="--color:#23dfcc">手签　·　近腕与远腕</li>
  <li style="--color:#ff543b">剑签　·　剑柄尾环</li><li style="--color:#ff543b">棍签　·　后段铜箍</li></ul></aside></main>
  <footer><div id="bar"></div></footer>`)
  await p.evaluate(()=>document.querySelector('svg').pauseAnimations())
  const list=Array.from({length:197},(_,i)=>i+109).filter(f=>f<=136||f>=156&&f<=241||f>=285)
  for(const [i,f] of list.entries()){
   await p.evaluate(async({f,line,progress})=>{
    const q=s=>document.querySelector(s)
    const close=f>=156&&f<193
    q('svg').setAttribute('viewBox',close?'294 79 586 354':'135 60 870 525')
    q('svg').setAttribute('preserveAspectRatio','xMidYMid slice')
    q('svg').setCurrentTime(f/30)
    for(const g of document.querySelectorAll('[data-inspect]')){
     if(g.dataset.inspect==='main')g.setAttribute('opacity',close?'.27':'1')
    }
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
