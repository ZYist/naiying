// Capture all panels from the exported animation. Layer views differ only
// by visibility, never by re-drawing a simplified hand or moving its pin.
const {launch,dir,ids,read}=require('./props-common.cjs')
const cards=[
 ['壹','丹桂折扇','五签','拈扇','甲签穿定骨，乙签牵末骨。','十片共轴，开到 99°。',32,32,56,[344,101,426,243],[396,120,352,201],[493,244,150,86]],
 ['贰','青釉茶盏','四签','托盏','杯签在外侧，拇指扶着盏壁。','杯足归案后才松掌。',42,19,69,[448,252,254,145],[444,146,216,123],[480,178,164,94]],
 ['叁','赤缨长枪','四签','环握与托杆','枪签穿铜箍，后手握、前手托。','两手始终相隔 108 格。',43,43,79,[377,220,330,188],[330,214,333,190],[422,240,281,161]],
 ['肆','八瓣绣球','七签','弧掌接球','一根球签从左掌送到右掌。','离掌后，腕签各随各手。',52,33,71,[288,170,273,156],[531,145,307,175],[546,184,257,147]]
]
const css=`*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 12% 0,#512219 0,#2b1612 45%,#1e110e);padding:50px 62px;color:#ffe4ae;font:30px 'Noto Sans CJK SC',sans-serif}
header,footer,.meta{display:flex;align-items:center;gap:30px}
.stamp{color:#ffdda1;background:#952a19;border:3px solid #eaa665;outline:4px solid #7f2518;transform:rotate(-5deg);font:800 33px/1.1 'Noto Serif CJK SC';padding:8px;border-radius:4px}
h1{font:700 66px/1.1 'Noto Serif CJK SC';letter-spacing:7px;margin:0}header i{height:1px;flex:1;background:#a66a3b}header span,footer{color:#e9b372;letter-spacing:3px}
main{display:grid;grid-template-columns:repeat(3,1fr);gap:30px;margin:16px 0 8px}.meta{border-top:1px solid #795037;margin-top:32px;padding-top:20px}
.meta strong{font:700 40px 'Noto Serif CJK SC';letter-spacing:3px}.meta em{font-style:normal;font-size:28px;border:1px solid #c69059;padding:3px 15px;color:#ffd486;background:#62251d}.meta span{margin-left:auto;color:#f5d0a2;letter-spacing:1px;font-size:28px}
svg{display:block;width:100%;height:auto;aspect-ratio:1.75;box-shadow:0 0 0 2px #a9794f}figure{margin:0;position:relative}figcaption{margin-top:15px;font-size:26px;letter-spacing:2px;color:#e6bb8b}b{color:#ffda8c;font:28px monospace;margin-right:20px}footer{margin-top:40px;padding:27px 0 0;border-top:1px solid #94633b;font-size:28px}footer span{margin-left:auto}`
;(async()=>{
 const b=await launch()
 try{
  // Render one SVG at a time to isolate all internal clip and gradient IDs.
  const tile=await b.newPage({offline:true,viewport:{width:1050,height:600}})
  const sheet=await b.newPage({offline:true,viewport:{width:2040,height:900}})
  for(const layers of [false,true]){
   let html='<style>'+css+'</style><header><div class="stamp">奶影<br>工坊</div><h1>'+(layers?'握掌与皮片遮挡':'四件小戏 · 操签拆解')+'</h1><i></i><span>'+(layers?'同帧逐层显露　 /　 02':'签头与骨眼　 /　 01')+'</span></header>'
   for(const [i,id] of ids.entries()){
    const [num,title,count,hand,line,note,wide,left,right,first,second,crop]=cards[i]
    const hints=['扇根夹在指腹与掌底之间。','腕钉落在盏底偏左处，拇指压住盏壁。','后掌四指环住杆身，前掌从下方承托。','指尖微收，露出绣球下缘的金线。']
    html+='<div class="meta"><strong>'+num+'　'+title+'</strong><em>'+(layers?hand:count)+'</em><span>'+(layers?hints[i]:line+'　'+note)+'</span></div><main>'
    await tile.setContent('<style>body{margin:0}svg{display:block;width:1050px;height:600px}</style>'+read(dir+id+'-rods.svg'))
    const picks=layers?[[i===0?32:right,crop,'露出掌底'],[i===0?32:right,crop,'叠入道具'],[i===0?32:right,crop,'覆上前指']]:
     [[wide,[0,0,1140,660],'全台 · '+count],[left,first,['共轴开屏','掌托杯足','双腕定距','左掌松开'][i]],[right,second,['回风','就唇','上挑','右掌接球'][i]]]
    for(const [j,[f,box,label]] of picks.entries()){
     await tile.evaluate(({j,layers,f,box})=>{
      const svg=document.querySelector('svg')
      svg.pauseAnimations();svg.setCurrentTime((f+.02)/30)
      svg.setAttribute('viewBox',box.join(' '));svg.setAttribute('preserveAspectRatio','xMidYMid slice')
      const show=(id,ok)=>document.getElementById('play-'+id).setAttribute('display',ok?'inline':'none')
      show('inspection',!layers&&j!==1);show('holds',!layers&&j===2)
      show('object',!layers||j>0);show('fingers',!layers||j>1)
     },{j,layers,f,box})
     const jpeg=await tile.screenshot({type:'jpeg',quality:97})
     html+='<figure><img style="display:block;width:100%;box-shadow:0 0 0 2px #ac7944" src="data:image/jpeg;base64,'+jpeg.toString('base64')+'"><figcaption><b>F'+String(f).padStart(3,'0')+'</b>'+label+'</figcaption></figure>'
    }
    html+='</main>'
   }
   html+='<footer>'+(layers?'从左到右依次加层。每排的腕钉、握位和道具姿态保持不变。':'金 · 主签　　青 · 腕签　　朱红 · 道具签　　紫 · 扇乙签　　黄点 · 握位')+'<span>奶影工坊　◆　四件小戏</span></footer>'
   await sheet.setContent(html);await sheet.evaluate(()=>document.fonts.ready)
   await sheet.screenshot({fullPage:true,path:dir+(layers?'layers':'diagram')+'.jpg',quality:95})
  }
 }finally{await b.close()}
})()
