const {chromium}=require('playwright'),fs=require('node:fs'),{spawn}=require('node:child_process'),{once}=require('node:events')
const dir='renders/rig-lab/',read=f=>fs.readFileSync(f,'utf8')
const hd={width:1920,height:1080}
async function sequence(p,file,list){
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-','-an',
  '-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709',
  '-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','15','-threads','3','-preset','veryfast',
  '-movflags','+faststart',dir+file+'.mp4'],{stdio:['pipe','inherit','inherit']})
 const done=once(ff,'close')
 try{
  for(const [setup,rate,from=166,to=261] of list){
   console.log('Rendering',setup.join('/'))
   await p.evaluate(a=>configure(...a),setup)
   for(let f=from;f<=to;f++){
    await p.evaluate(n=>renderAt(n),f)
    const buf=await p.screenshot({type:'jpeg',quality:96})
    for(let i=0;i<rate;i++)if(!ff.stdin.write(buf))await once(ff.stdin,'drain')
   }
  }
 }finally{ff.stdin.end()}
 if((await done)[0]!==0)throw Error('Encoding failed')
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
 try{
  const p=await b.newPage({offline:true,viewport:hd})
  p.on('pageerror',e=>{throw e})
  await p.setContent(read(dir+'index.html'))
  await p.addStyleTag({content:read('lab/film.css')})
  await p.addScriptTag({content:read('lab/film.js')})
  for(const [name,config,f] of [['mounts',['plate'],224],['comparison',['compare'],199],['detail',['detail',2],197],['stage',['clean',2],199]]){
   await p.evaluate(({config,f})=>{configure(...config);renderAt(f);return document.fonts.ready.then(()=>true)},{config,f})
   await p.screenshot({path:dir+name+'.jpg',quality:96})
  }
  if(process.argv.includes('--check'))return
  if(!process.argv.includes('--analysis'))await sequence(p,'stage',[[['clean',0],1],[['clean',1],1],[['clean',2],1]])
  if(!process.argv.includes('--stage'))await sequence(p,'inspection',[[['compare'],2],[['detail',0],2],[['detail',1],2],[['detail',2],2],[['compare',0,1,34],2]])
 }finally{await b.close()}
})()
