// Frame plates and isolated details are sampled from the same live SMIL.
const {chromium}=require('playwright'),fs=require('node:fs')
const dir='renders/sword/'
const story=[
 [22,'合掌','奶影回腕握剑，奶花双手架棍。'],
 [55,'出鞘','顺鞘抽直，待剑尖离鞘才转腕。'],
 [88,'亮剑','奶影沉身，先把剑锋立稳。'],
 [120,'架住','剑压棍身，两件兵器停住七帧。'],
 [181,'上挑','再接一剑，奶花顺势翻棍上挑。'],
 [197,'脱手','手已摊开，剑却自己转了起来。'],
 [222,'落定','剑尖点地，两人跟着一缩。'],
 [264,'对视','“剑倒是站稳了。”'],
 [349,'捧腹','奶影先笑，奶花慢十帧跟上。']
]
const hand=[389,253,191,105],release=[367,220,258,142]
const close=[
 [120,'掌底','掌底贴腕，铆钉处留出转动余地。',hand,'heel'],
 [120,'夹柄','缠柄压在掌底上方，剑格在虎口外。',hand,'middle'],
 [120,'扣指','四指扣住缠柄，拇指再压住食指。',hand],
 [120,'一棍双握','棍上两握位相距 105，双腕各有手签。',[558,212,378,208],'arms'],
 [120,'剑前棍后','剑刃遮住棍身，交点停住七帧。',[471,150,267,147],'contact'],
 [181,'随棍上挑','交点向左上移，换签前仍由掌片握剑。',[386,121,392,216],'contact'],
 [181,'最后一帧握持','剑仍随手走，握柄处没有独立签。',release],
 [182,'换片接签','手签留在腕上，道具签接住剑柄。',release,'rod'],
 [197,'独立转剑','道具签带剑翻转，奶影双手已经分开。',[314,118,433,238],'rod']
]
const css=`*{box-sizing:border-box}body{width:1920px;margin:0;padding:60px 66px 42px;background:radial-gradient(ellipse at 14% 6%,#4a2218 0%,#281410 56%,#1c0f0e 100%);color:#ffe7b8;font-family:'Noto Serif CJK SC',serif}
header{display:flex;align-items:center;gap:32px;margin-bottom:42px}
.stamp{transform:rotate(-3deg);text-align:center;line-height:1.06;font-weight:800;font-size:36px;padding:6px 7px 10px;background:#a33220;border:2px solid #ffb567;outline:3px solid #9a3820;border-radius:5px;color:#ffdca2}
h1{font-size:66px;letter-spacing:6px;line-height:1.2;margin:0;font-weight:700}
.rule{flex:1;height:1px;background:#a46b3a;position:relative}.rule:before,.rule:after{content:'';width:11px;height:11px;transform:rotate(45deg);background:#ebb666;position:absolute;top:-5px}
.rule:after{right:0}.ref{text-align:right;color:#e7ae68;font:500 23px/1.8 'Noto Sans CJK SC';letter-spacing:3px}
main{display:grid;grid-template-columns:repeat(3,1fr);gap:40px 33px}
figure{margin:0;border-top:2px solid #e0a055;overflow:hidden}
img{display:block;width:100%;border:1px solid #ae743d;border-top:0;aspect-ratio:574/316}
h2{font-size:34px;line-height:1.25;margin:20px 0 9px;display:flex;gap:17px;align-items:center;letter-spacing:2px}
b{font:600 24px/1.4 monospace;color:#ffca76;border-right:1px solid #ce8f4d;padding-right:17px}
p,footer{margin:0;font:400 25px/1.5 'Noto Sans CJK SC';color:#e8c49e}
footer{border-top:1px solid #935a38;margin-top:41px;padding-top:24px;display:flex;justify-content:space-between;color:#d9a772;font-size:23px;letter-spacing:2px}`
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
 try{
  const p=await browser.newPage({offline:true,viewport:{width:1148,height:632}})
  p.on('pageerror',e=>{throw e})
  await p.setContent(fs.readFileSync('index.html','utf8'))
  const xml=await p.evaluate(()=>xmlText(makeShow(composeSword)))
  await p.goto('about:blank')
  await p.setContent('<style>body{margin:0}svg{display:block;width:100%;height:100vh}</style>'+xml)
  await p.evaluate(()=>document.querySelector('svg').pauseAnimations())
  const sheet=await browser.newPage({offline:true,viewport:{width:1920,height:900}})
  for(const [j,frames] of [story,close].entries()){
   const cards=[]
   for(const [f,name,text,box=[89,56,962,530],mode] of frames){
    await p.evaluate(({f,box,mode})=>{
     const svg=document.querySelector('svg'),g=id=>document.getElementById('duel-'+id)
     svg.setAttribute('viewBox',box.join(' '))
     svg.setAttribute('preserveAspectRatio','xMidYMid slice')
     svg.setCurrentTime(f/30)
     const toggle=(id,on)=>g(id).setAttribute('display',on?'inline':'none')
     toggle('jian',mode!=='heel')
     toggle('jian-fingers',!['heel','middle'].includes(mode))
     toggle('guide',mode==='arms'||mode==='contact')
     g('prop-rod').setAttribute('stroke',mode==='rod'?'#bc2716':'#2d1414')
    },{f,box,mode})
    const uri=(await p.screenshot()).toString('base64')
    cards.push(`<figure><img src="data:image/png;base64,${uri}"><h2><b>F${String(f).padStart(3,'0')}</b>${name}</h2><p>${text}</p></figure>`)
   }
   const title=j?'掌片、兵器与操签':'奶影学剑'
   const notes=j?'青点为骨眼，金点为握位，红点为交点。末两格用朱红标出独立道具签。':'从 F000 开始计帧。先看出鞘，再看两次交锋，最后看脱手后的眼神。'
   await sheet.setContent(`<!doctype html><meta charset="utf-8"><style>${css}</style><header><div class="stamp">奶影<br>工坊</div><h1>${title}</h1><div class="rule"></div><div class="ref">${j?'奶影学剑　／　局部拆解':'花园戏台　／　关键帧'}<br>30 帧每秒　·　15.6 秒</div></header><main>${cards.join('')}</main><footer><span>${notes}</span><span>奶影戏　◆　${j?'02':'01'} / 02</span></footer>`)
   await sheet.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))})
   await sheet.screenshot({fullPage:true,path:dir+(j?'grips':'story')+'.jpg',quality:96})
  }
 }finally{await browser.close()}
})()
