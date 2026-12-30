// Render the exact exported SMIL clock. No real-time screen recording.
const {dir,ids,launch,read}=require('./props-common.cjs')
const {spawn}=require('node:child_process'),{once}=require('node:events')
const mode=process.argv[2]||'show',review=mode==='rods'
const cues=[
 ['壹','丹桂折扇','五签','甲签接定骨，乙签牵末骨。','十片扇骨共用一轴，依次张开。','拇指与食指拈住扇根。',[12,65,107,132]],
 ['贰','青釉茶盏','四签','杯签扣在杯足外侧。','手腕托底，拇指贴住盏壁。','杯沿触唇，归案后才撤掌。',[10,36,49,83,104,124]],
 ['叁','赤缨长枪','四签','后手握杆，前手托枪。','枪签接在两手之间的铜箍。','两处握位始终相隔 108 格。',[23,55,64,93,112,128]],
 ['肆','八瓣绣球','七签','一根球签始终扣住上方吊耳。','左掌放开，球签带球过顶。','右掌接住，两根腕签各归原主。',[18,95]]
]
const css=`*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 20% 0,#50251b,#211210 75%);color:#ffe6b7;font:32px 'Noto Serif CJK SC',serif;padding:54px 62px}
header,main,footer{display:flex;align-items:center;gap:36px}header{font-weight:650;font-size:44px;letter-spacing:5px}header i{flex:1;height:1px;background:#94552f}header span,footer{color:#eeb572;font:29px 'Noto Sans CJK SC',sans-serif}
main{margin-top:60px;gap:60px}svg{display:block;width:1310px;height:760px;flex-shrink:0;box-shadow:0 0 0 2px #b67c49,0 15px 42px #140602}
#frame{font:32px monospace;color:#edb570}h1{font-size:66px;letter-spacing:5px;margin:15px 0 28px}p{font:32px/1.55 'Noto Sans CJK SC',sans-serif;color:#ffe1bd;margin:16px 0}ul{display:grid;grid-template-columns:1fr 1fr;gap:14px;list-style:none;border-top:1px solid #925632;padding:30px 0 0;margin:38px 0 0}li{font:27px 'Noto Sans CJK SC',sans-serif}li:before{content:'';display:inline-block;width:19px;height:19px;background:var(--ink);border-radius:50%;margin-right:12px}footer{margin-top:48px;letter-spacing:3px}footer div{height:6px;flex:1;background:#653123}footer i{display:block;height:100%;background:#f3b655}`
async function record(b,index){
 const id=ids[index],out=dir+id+'-'+mode+'.mp4'
 const enc=spawn('ffmpeg',['-loglevel','error','-f','image2pipe','-framerate',review?'15':'30','-vcodec','mjpeg','-i','-','-an','-vf','fps=30,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','15','-threads','2','-preset','veryfast','-movflags','+faststart','-y',out],{stdio:['pipe','inherit','inherit']})
 const ended=once(enc,'close')
 const p=await b.newPage({offline:true,viewport:{width:1920,height:1080}})
 try{
  const xml=read(dir+id+(review?'-rods':'')+'.svg')
  const [num,title,count,a,c,d,ranges]=cues[index]
  const film=review?`<style>${css}</style><header>四件小戏 <span>操签拆解</span><i></i><span>半速回看　 /　 奶影工坊</span></header><main>${xml}<aside><div id="frame"></div><h1>${title}</h1><p>${a}</p><p>${c}</p><p>${d}</p><ul>
  <li style="--ink:#ffbe39">主签</li><li style="--ink:#23dfcc">腕签</li><li style="--ink:#ff543b">${index?'道具签':'甲签'}</li>${index?'':'<li style="--ink:#9688ff">乙签</li>'}<li style="--ink:#ffdf64">握位</li></ul></aside></main><footer>第${num}折<div><i></i></div>${count}同台</footer>`:
   '<style>body{margin:0;background:#321611;display:grid;place-items:center}svg{display:block;width:1865.45px;height:1080px}</style>'+xml
  await p.setContent(film)
  await p.evaluate(async()=>{document.querySelector('svg').pauseAnimations();await document.fonts.ready})
  const frames=Array.from({length:144},(_,i)=>i).filter(f=>!review||ranges.some((v,j)=>j%2===0&&f>=v&&f<=ranges[j+1]))
  for(const [i,f] of frames.entries()){
   await p.evaluate(({f,progress,index})=>{
    const svg=document.querySelector('svg')
    svg.setCurrentTime((f+.02)/30)
    if(document.querySelector('#frame')){
     document.querySelector('#frame').textContent='F'+String(f).padStart(3,'0')+'  /  '+(f/30).toFixed(2)+' s'
     document.querySelector('footer i').style.width=progress+'%'
     const close=[f<32||f>=110,f>=40&&f<=83,f<=55,f<38||f>=67][index]
     const crop=['370 90 498 289','379 87 426 247','289 125 546 317',f<38?'246 137 485 282':'450 141 424 246']
     svg.setAttribute('viewBox',close?crop[index]:'0 0 1140 660')
    }
   },{f,index,progress:(i+1)/frames.length*100})
   const bytes=await p.screenshot({type:'jpeg',quality:96})
   if(!enc.stdin.write(bytes))await once(enc.stdin,'drain')
   if(i%40===0)console.log(id,i,frames.length)
  }
 }finally{enc.stdin.end();await p.close()}
 if((await ended)[0])throw Error(out)
}
;(async()=>{
 const b=await launch()
 try{
  for(let i=0;i<4;i+=2)await Promise.all([record(b,i),record(b,i+1)])
  const ff=spawn('ffmpeg',['-loglevel','error','-f','concat','-safe','0','-protocol_whitelist','file,pipe','-i','pipe:0','-c','copy','-movflags','+faststart','-y',dir+mode+'.mp4'],{stdio:['pipe','inherit','inherit']})
  const done=once(ff,'close')
  ff.stdin.end(ids.map(id=>'file file:'+process.cwd()+'/'+dir+id+'-'+mode+'.mp4').join('\n'))
  if((await done)[0])throw Error('join')
 }finally{await b.close()}
})()
