// Frame plates and isolated details are sampled from the same live SMIL.
const {chromium}=require('playwright'),fs=require('node:fs')
const dir='renders/eight/'
const story=[
 [22,'合掌','奶影回腕握剑，奶花双手架棍。'],
 [55,'出鞘','顺鞘抽直，待剑尖离鞘才转腕。'],
 [88,'亮剑','奶影沉身，先把剑锋立稳。'],
 [120,'架住','剑压棍身，两件兵器停住七帧。'],
 [181,'上挑','奶花顺势翻棍，剑随交点抬起。'],
 [197,'脱手','手已摊开，剑却自己转了起来。'],
 [222,'落定','剑尖点地，两人跟着一缩。'],
 [264,'对视','“剑倒是站稳了。”'],
 [349,'捧腹','奶影先笑，奶花慢十帧跟上。']
]
const release=[359,213,251,138],stage=[70,42,1000,550]
const close=[
 [120,'八签同台','两根主签、四根手签、两根兵器签。',stage,'all'],
 [120,'剑签装在尾环','尾环大销与金色小销同属一个签头。',[402,271,137,75],'clean'],
 [120,'棍签装在铜箍','签头在后手之外，避开两处握位。',[589,246,365,201],'staff'],
 [181,'上挑 · 仍在手中','青点落在腕钉，红点落在尾环。',release,'jian'],
 [182,'松手 · 签头不动','前后两帧，尾环都在同一位置。',release,'jian'],
 [185,'分离 · 手退剑起','腕签随张掌退开，剑签带柄向右。',release,'jian'],
 [197,'翻转','原剑签持续控制剑身方向。',[304,114,466,257],'jian'],
 [222,'定尖','剑尖固定在台口，剑签仍扣着尾环。',[310,294,554,305],'weapon'],
 [349,'捧腹','兵器与签已同撤，两副影偶保留六签。',stage,'all']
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
  const xml=fs.readFileSync(dir+'inspection.svg','utf8')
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
     const layer=g('inspection')
     layer.setAttribute('display',mode&&mode!=='clean'?'inline':'none')
     for(const track of layer.children){
      const {piece,inspect}=track.dataset
      const on=mode==='all'||mode===piece||mode===inspect||
       (mode==='jian'&&piece==='naiying-palm')||(mode==='staff'&&['naihua-palm','naihua-farHand'].includes(piece))
      track.setAttribute('display',on?'inline':'none')
      track.lastElementChild.setAttribute('display',mode==='all'?'inline':'none')
      track.querySelector('circle').setAttribute('r',mode==='jian'?6:8)
     }
    },{f,box,mode})
    const uri=(await p.screenshot()).toString('base64')
    cards.push(`<figure><img src="data:image/png;base64,${uri}"><h2><b>F${String(f).padStart(3,'0')}</b>${name}</h2><p>${text}</p></figure>`)
   }
   const title=j?'八签拆解':'奶影学剑'
   const notes=j?'金色为主签，青色为手签，朱红为兵器签。中排使用相同取景，便于核对松手瞬间。':'从 F000 开始计帧。先看出鞘，再看两次交锋，最后看脱手后的眼神。'
   await sheet.setContent(`<!doctype html><meta charset="utf-8"><style>${css}</style><header><div class="stamp">奶影<br>工坊</div><h1>${title}</h1><div class="rule"></div><div class="ref">${j?'奶影学剑　／　签头与铆眼':'花园戏台　／　关键帧'}<br>30 帧每秒　·　15.6 秒</div></header><main>${cards.join('')}</main><footer><span>${notes}</span><span>奶影戏　◆　${j?'02':'01'} / 02</span></footer>`)
   await sheet.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))})
   await sheet.screenshot({fullPage:true,path:dir+(j?'rods':'story')+'.jpg',quality:96})
  }
 }finally{await browser.close()}
})()
