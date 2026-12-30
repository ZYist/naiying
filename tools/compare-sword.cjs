// Matching frame numbers in two independent exported films. Reconstruct the
// coloured rays from each file's evaluated shaft matrices, never from counts.
const fs=require('node:fs'),{chromium}=require('playwright')
const {spawn,execFileSync}=require('node:child_process'),{once}=require('node:events')
const dir='renders/eight/'
const css=`*{box-sizing:border-box}body{margin:0;width:1920px;height:1080px;padding:62px 60px 42px;color:#ffe4b2;font:28px 'Noto Sans CJK SC',sans-serif;background:radial-gradient(ellipse at 10% 12%,#49221a,#241210 77%)}
header,footer,.tag,.caption{display:flex;align-items:center}header{gap:28px}
.stamp{background:#a53223;border:2px solid #ffc379;outline:3px solid #922b1e;border-radius:4px;padding:5px 7px 8px;transform:rotate(-4deg);font:800 31px/1.06 'Noto Serif CJK SC'}
h1{font:700 56px/1.28 'Noto Serif CJK SC';letter-spacing:5px;margin:0}
header span,#clock{color:#e8ac63;font-size:28px}header i{flex:1;height:1px;background:#a06035}
main{display:grid;grid-template-columns:repeat(2,880px);gap:40px;margin-top:46px}
.tag{gap:24px;margin-bottom:16px;font-weight:600;letter-spacing:3px}
.tag .title{font:600 36px 'Noto Serif CJK SC'}
.tag small{color:#ecb26c;font:23px monospace;letter-spacing:1px}
.count{margin-left:auto;letter-spacing:2px;font:500 27px 'Noto Sans CJK SC';color:#ffcb77}
.panel{box-shadow:0 0 0 1px #dd9959,0 12px 30px #1e0e0a}
svg{display:block;width:880px;height:513px}
.caption{color:#f4cd9d;margin:26px 0 0;letter-spacing:1px;font-size:26px;line-height:1.55}
footer{gap:42px;border-top:1px solid #864f30;padding-top:27px;margin-top:44px;font-size:26px}
footer b{font-weight:500;letter-spacing:2px}footer b:before{content:'';display:inline-block;width:17px;height:17px;border-radius:50%;background:currentColor;margin-right:12px}
footer span{margin-left:auto;color:#cd9f77;letter-spacing:2px}
#clock{font-family:monospace;font-size:34px}
`
const cues=[
 [109,'迎剑','两副影偶各三根签，兵器没有单独的签。','剑签扣在柄尾，棍签接在后手之外的铜箍。'],
 [119,'架棍','两根手签跟腕，棍身没有装签点。','两手分握棍身，棍签与两根手签配合。'],
 [165,'上挑','剑的位置和角度由动作谱直接给出。','腕签与剑签分开，腕钉和尾环共同定位。'],
 [182,'松手','此时才出现剑签，签头落在原握位。','手签随腕退开，原剑签留在尾环。'],
 [193,'翻转','剑签接在缠柄中部，棍仍没有独立签。','定向销带剑翻转，剑签不离尾环。'],
 [222,'定尖','剑尖点地后，临时剑签立即消失。','剑签仍扣住尾环，绕固定剑尖带动回摆。'],
 [285,'撤场','暗场后保留两副影偶的六根签。','两根兵器签随剑棍同时撤下，保留六签。']
]
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
 const p=await b.newPage({offline:true,viewport:{width:1920,height:1080}})
 p.on('pageerror',e=>{throw e})
 try{
  const path=dir+'previous.svg'
  if(!fs.existsSync(path)){
   const old=execFileSync('git',['show','b2dc882:index.html'],{maxBuffer:3000000,encoding:'utf8'})
   await p.setContent(old)
   const baseline=await p.evaluate(()=>{
    const svg=makeShow(composeSword)
    svg.querySelector('#duel-guide').remove()
    return xmlText(svg)
   })
   fs.writeFileSync(path,baseline)
   await p.goto('about:blank')
  }
  const films=[fs.readFileSync(path,'utf8').replaceAll('duel-','old-'),fs.readFileSync(dir+'naiying-sword.svg','utf8')]
  await p.setContent(`<!doctype html><meta charset="utf-8"><style>${css}</style>
   <header><div class="stamp">奶影<br>工坊</div><h1>奶影学剑</h1><span>新旧操签对照</span><i></i><div id="step"></div><div id="clock"></div></header>
   <main>${films.map((film,i)=>`<section><div class="tag"><span class="title">${i?'八签版':'初版'}</span><small>1.3.0-sword.${i+1}</small><div class="count"></div></div><div class="panel">${film}</div><div class="caption"></div></section>`).join('')}</main>
   <footer><b style="color:#ffbe39">主签</b><b style="color:#23dfcc">手签</b><b style="color:#ff6850">兵器签</b><span id="legend"></span></footer>`)
  await p.evaluate(()=>{
   for(const [k,svg] of [...document.querySelectorAll('svg')].entries()){
    svg.pauseAnimations()
    svg.setAttribute('viewBox','114 52 912 532')
    const shafts=k?[...svg.querySelectorAll('[data-rod]')]:[...svg.querySelectorAll('[id^="old-rods0-stick"],[id^="old-rods1-stick"],#old-prop-rod')]
    if(shafts.length!==(k?8:7))throw Error('Missing source rods')
    const layer=document.createElementNS(svg.namespaceURI,'g')
    svg.append(layer)
    svg.overlay=()=>{
     const live=shafts.filter(r=>+getComputedStyle(r).opacity>.5)
     const byRole=r=>r.dataset.rod||(r.id.endsWith('stick0')?'main':r.id.endsWith('prop-rod')?'weapon':'hand')
     const mapped=live.map(g=>{
      const m=svg.getScreenCTM().inverse().multiply(g.getScreenCTM())
      const color={main:'#ffbe39',hand:'#23dfcc',weapon:'#ff543b'}[byRole(g)]
      const x=m.e,y=m.f,to=x+(577-y)*m.c/m.d
      return {color,x,y,to}
     })
     layer.innerHTML=mapped.map(({x,y,to,color})=>`<path d="M${x} ${y}L${to} 577" stroke="#31150e" stroke-width="7"/><path d="M${x} ${y}L${to} 577" stroke="${color}" stroke-width="3.6"/>`).join('')+
      mapped.map(({x,y,color})=>`<circle cx="${x}" cy="${y}" r="8" fill="${color}" stroke="#35170e" stroke-width="2"/><circle cx="${x}" cy="${y}" r="3" fill="#34160e" stroke="#fff4cc"/>`).join('')
     const n=live.filter(r=>byRole(r)==='weapon').length
     svg.closest('section').querySelector('.count').textContent=live.length+' 根签　·　兵器签 '+n+' 根'
    }
   }
  })
  const paint=async(f,still)=>{
   await p.evaluate(async({f,step,still})=>{
    document.querySelectorAll('svg').forEach((svg,k)=>{
     svg.setCurrentTime(f/30)
     svg.overlay()
     document.querySelectorAll('.caption')[k].textContent=step[k+2]
    })
    document.querySelector('#step').textContent=step[1]
    document.querySelector('#clock').textContent='F'+f+'  /  '+(f/30).toFixed(2)+' s'
    document.querySelector('#legend').textContent=still?'同帧复查　·　签头与签杆着色显示':'同帧着色　·　三分之一速　·　节选'
    await document.fonts.ready
   },{f,step:cues.findLast(([start])=>f>=start),still})
   return p.screenshot({type:'jpeg',quality:96})
  }
  fs.writeFileSync(dir+'comparison.jpg',await paint(120,true))
  const ff=spawn('ffmpeg',['-loglevel','error','-f','image2pipe','-framerate','10','-vcodec','mjpeg','-i','-','-an','-vf','fps=30,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','veryfast','-threads','3','-crf','16','-movflags','+faststart','-y',dir+'comparison.mp4'],{stdio:['pipe','inherit','inherit']})
  const finished=once(ff,'close')
  try{
   for(let f=109;f<=305;f++){
    if(f>137&&f<156||f>242&&f<285)continue
    const frame=await paint(f,false)
    if(!ff.stdin.write(frame))await once(ff.stdin,'drain')
   }
  }finally{ff.stdin.end()}
  if((await finished)[0])throw Error('Comparison encoding failed')
 }finally{await b.close()}
})()
