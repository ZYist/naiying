const fs=require('fs'),assert=require('assert'),{chromium}=require('playwright')
;(async()=>{let b=await chromium.launch({executablePath:process.env.CHROME || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)})
try{
const scene=process.argv[2]
const source=fs.readFileSync('index.html','utf8')
const p=await b.newPage({viewport:{width:1240,height:900}})
await p.setContent(source)
await p.evaluate(id=>{pause(true);t=2.1;if(id)chooseStage(id);draw()},scene)
if(scene){
 const out='../../renders/'+require('path').basename(process.cwd())+'/'+scene
 fs.mkdirSync(out,{recursive:true})
 process.chdir(out)
}
await p.waitForTimeout(300)
await p.screenshot({path:'preview.jpg'})
if(await p.locator("#anchors").count()){await p.evaluate(()=>{$("bones").checked=false;$("anchors").checked=true;draw()});await p.locator("svg").screenshot({path:"anchors.jpg"});await p.evaluate(()=>{$("anchors").checked=false;draw()})}
assert(await p.evaluate(()=>{let base=pose(0); for(const [i,k] of [[4,"head"],[5,"far"],[6,"belly"]]){mods[i]=9;let m=pose(0);mods[i]=0;if(String(m[k])===String(base[k])||String(m.torso)!==String(base.torso))return false}return true}))
for(let i=0;i<4;i++){
 let data=await p.evaluate(i=>{act=i;t=0;draw();const start=pose(0);for(let f=0;f<dur[i]*30;f++){let m=pose(f/30);if(['footR','footL'].some(k=>String(start[k])!==String(m[k])))throw Error('foot slip')}
 return encode()},i)
 fs.writeFileSync(['blink','wave','squat','all'][i]+'.svg',data)
}
await p.setViewportSize({width:900,height:660})
await p.goto('about:blank')
await p.setContent('<style>body{margin:0}</style>'+fs.readFileSync('all.svg','utf8'))
await p.waitForTimeout(250)
assert(await p.evaluate(()=>{let s=document.querySelector('svg');s.pauseAnimations();function get(t,k){s.setCurrentTime(t);return document.getElementById(k).getCTM()}
return get(0,'lid').a<1&&get(.4,'lid').a>1.75&&get(2.1,'palm').f<get(0,'palm').f-75&&get(5,'torso').f>get(0,'torso').f+40}))
for(let i=0;i<192;i++){
await p.evaluate(t=>document.querySelector('svg').setCurrentTime(t),i/30)
let buf=await p.screenshot({type:'jpeg',quality:95})
if(i===63)fs.writeFileSync('wave.jpg',buf)
if(!process.stdout.write(buf))await new Promise(r=>process.stdout.once('drain',r))
}
}finally{await b.close()}})()
