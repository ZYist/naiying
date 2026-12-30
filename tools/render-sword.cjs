// Output is a silent, frame-exact recording of the exported SVG, not a
// screen capture of a running UI. Pipe the JPEG frames into FFmpeg.
const {chromium}=require('playwright'),fs=require('node:fs'),{once}=require('node:events'),{spawn}=require('node:child_process')
const dir='renders/eight/'
const {frames,fps}=JSON.parse(fs.readFileSync(dir+'report.json','utf8'))
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)})
 const enc=spawn('ffmpeg',['-loglevel','error','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','-',
  '-an','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709',
  '-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','15','-threads','4','-preset','veryfast',
  '-movflags','+faststart','-y',dir+'naiying-sword.mp4'],{stdio:['pipe','inherit','inherit']})
 const finished=once(enc,'close')
 try{
  const p=await browser.newPage({offline:true,viewport:{width:1920,height:1080}})
  p.on('pageerror',e=>{throw e})
  const style='<style>body{margin:0;background:#361610;display:grid;place-items:center}svg{display:block;width:1865.45px;height:1080px}</style>'
  await p.setContent(style+fs.readFileSync(dir+'naiying-sword.svg','utf8'))
  await p.evaluate(async()=>{
   document.querySelector('svg').pauseAnimations()
   await document.fonts.ready
  })
  for(let f=0;f<frames;f++){
   await p.evaluate(t=>document.querySelector('svg').setCurrentTime(t),f/fps)
   const frame=await p.screenshot({type:'jpeg',quality:97})
   if(!enc.stdin.write(frame))await once(enc.stdin,'drain')
   if(f%60===0)console.log('Recording',f,'/',frames)
  }
 }finally{
  enc.stdin.end()
  await browser.close()
 }
 if((await finished)[0])throw Error('FFmpeg encoding failed')
 console.log('Saved '+dir+'naiying-sword.mp4')
})()
