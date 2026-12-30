async function gifFrame(clip,o,time,canvas){
 const xml=clip.snapshot(time,o)
 const src=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml'}))
 try{
  const img=new Image()
  img.src=src
  await img.decode()
  canvas.width=o.width;canvas.height=o.height
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  const {width:w,height:h}=canvas
  // Captioned stickers reserve a small strip beneath the feet.
  const inset=o.text&&o.mode==='sticker' ? .13*h : 0
  ctx.drawImage(img,inset/2,0,w-inset,h-inset)
  if(o.text){
   const size=Math.round(Math.min(w*.1,h*.15))
   ctx.font='bold '+size+'px "Noto Sans CJK SC","Microsoft YaHei",sans-serif'
   ctx.lineJoin='round';ctx.lineWidth=size*.14
   ctx.strokeStyle='#41190d';ctx.fillStyle='#ffeca8'
   ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.strokeText(o.text,w/2,h-size*.85,w*.92)
   ctx.fillText(o.text,w/2,h-size*.85,w*.92)
  }
  return ctx.getImageData(0,0,w,h).data
 }finally{URL.revokeObjectURL(src)}
}
async function gifEncode(clip,o,progress){
 const canvas=document.createElement('canvas')
 const total=Math.max(2,Math.round(o.duration*o.rate)),samples=new Map()
 const raster=i=>gifFrame(clip,o,o.start+i*o.duration/total,canvas)
 // Bound memory independently of clip length. Only keep six sample images.
 for(let j=0;j<Math.min(6,total);j++){
  progress(0)
  const i=Math.floor(j*total/Math.min(6,total))
  samples.set(i,await raster(i))
 }
 const palette=gifPalette(samples.values())
 const writer=gifWriter(o.width,o.height,palette)
 const clock=i=>Math.round(100*i*o.duration/total)
 for(let i=0;i<total;i++){
  progress(i/total)
  writer.add(samples.get(i)||await raster(i),clock(i+1)-clock(i))
  if(i%3===0)await new Promise(resolve=>setTimeout(resolve,0))
 }
 progress(1)
 return writer.finish()
}
function openGif(source,title,resume,at=0){
 const dialog=$('gifDialog'),options=$('gifOptions'),canvas=$('gifCanvas'),result=$('gifResult')
 const make=$('gifMake'),save=$('gifSave'),message=$('gifStatus'),progress=$('gifProgress')
 const mode=$('gifMode'),seek=$('gifScrub'),start=$('gifStart'),length=$('gifLength')
 const file=$('gifFile'),reset=$('gifReset')
 let clip,name,url,busy=false,revision=0,clock=0
 const clean=()=>{
  if(url)URL.revokeObjectURL(url)
  url=null;result.removeAttribute('src');result.hidden=true;canvas.hidden=false;save.disabled=true
 }
 const status=(text,error=false)=>{
  message.textContent=text
  message.style.color=error?'#ff9a8b':''
 }
 const lock=b=>{
  busy=options.disabled=file.disabled=reset.disabled=seek.disabled=b
  file.parentElement.style.opacity=b ? .45 : 1
  progress.hidden=!b;progress.value=0
  make.textContent=b?'取消生成':'生成 GIF'
 }
 function settings(){
  const size=+$('gifSize').value,full=mode.value==='full',ratio=clip.box[2]/clip.box[3]
  const width=full&&ratio<1?Math.max(1,Math.round(size*ratio)):size
  const height=full&&ratio>1?Math.max(1,Math.round(size/ratio)):size
  const from=start.valueAsNumber,len=length.valueAsNumber
  if(!(from>=0&&from<clip.duration&&len>=.1&&len<=8&&from+len<=clip.duration+.005))
   throw Error('请在片长内选择 0.1 至 8 秒。调整起点后可缩短时长。')
  return {width,height,start:from,duration:len,rate:+$('gifRate').value,mode:mode.value,
   pan:+$('gifPan').value/100,zoom:+$('gifZoom').value/100,text:$('gifText').value.trim()}
 }
 async function preview(){
  if(busy||!clip)return
  clean()
  const id=++revision
  $('gifCrop').hidden=mode.value==='full'
  make.disabled=true
  try{
   const o=settings()
   seek.min=o.start;seek.max=o.start+o.duration-.001
   const t=Math.max(o.start,Math.min(o.start+o.duration-.001,+seek.value))
   $('gifStamp').textContent=t.toFixed(2)+' s'
   status(o.width+' × '+o.height+' px　·　'+Math.max(2,Math.round(o.duration*o.rate))+' 帧　·　循环')
   const frame=document.createElement('canvas')
   await gifFrame(clip,o,t,frame)
   if(id!==revision)return
   canvas.width=frame.width;canvas.height=frame.height
   canvas.getContext('2d').drawImage(frame,0,0)
   make.disabled=false
  }catch(err){if(id===revision)status(err.message,true)}
 }
 function load(src,label,time=0){
  try{
   const parsed=gifSource(src)
   if(parsed.duration<.1)throw Error('动画时长需至少 0.1 秒')
   clip=parsed;name=label
   $('gifName').textContent=name+'　·　'+clip.duration.toFixed(2)+' 秒'
   mode.options[0].disabled=!clip.solo
   mode.value=clip.solo?'sticker':'full'
   $('gifZoom').value=100;$('gifPan').value=50
   start.max=(clip.duration-.1).toFixed(2)
   start.value=clip.duration<=8?'0':Math.min(time,Math.max(0,clip.duration-3)).toFixed(2)
   length.value=(Math.floor(Math.min(8,clip.duration-(+start.value))*100+.0001)/100).toFixed(2)
   seek.min=0;seek.max=clip.duration;seek.value=start.value
   preview()
  }catch(err){status(err.message,true)}
 }
 lock(false);make.disabled=true;options.disabled=true
 $('gifName').textContent='请选择动态 SVG'
 $('gifText').value='';canvas.width=canvas.height=320
 canvas.getContext('2d').clearRect(0,0,320,320)
 dialog.showModal()
 const original=()=>{clock++;load(source,title,at);options.disabled=!clip}
 original()
 reset.onclick=original
 file.onchange=async()=>{
  const f=file.files[0];file.value=''
  if(!f)return
  if(f.size>12*1024*1024){status('请选择 12 MB 以内的 SVG',true);return}
  const n=++clock
  try{
   const src=await f.text()
   if(n!==clock||busy||!dialog.open)return
   load(src,f.name.replace(/\.svg$/i,''));options.disabled=!clip
  }catch(err){status(err.message,true)}
 }
 seek.oninput=preview
 options.oninput=e=>{
  if(!clip)return
  if(e.target===start){
   if(+start.value+(+length.value)>clip.duration&&clip.duration-(+start.value)>=.1)
    length.value=Math.min(8,clip.duration-(+start.value)).toFixed(2)
   seek.min=0;seek.max=clip.duration;seek.value=start.value
  }
  preview()
 }
 save.onclick=()=>{
  if(!url)return
  const a=document.createElement('a');a.download=name+'.gif';a.href=url;a.click()
 }
 make.onclick=async()=>{
  if(busy){revision++;lock(false);status('已取消，取景设置已保留。');return}
  const id=++revision
  clean();lock(true)
  try{
   const o=settings()
   const blob=await gifEncode(clip,o,value=>{
    if(!dialog.open||id!==revision)throw Error('已取消')
    progress.value=value
    status(value?'正在生成　'+Math.round(value*100)+'%':'正在选取颜色…')
   })
   if(id!==revision)return
   url=URL.createObjectURL(blob)
   result.src=url;result.hidden=false;canvas.hidden=true
   save.disabled=false
   status(o.width+' × '+o.height+' px　·　'+o.duration+' 秒　·　'+(blob.size<1048576?Math.ceil(blob.size/1024)+' KB':(blob.size/1048576).toFixed(2)+' MB'))
  }catch(err){if(id===revision)status('生成失败 · '+err.message,true)}
  finally{if(id===revision)lock(false)}
 }
 $('gifClose').onclick=()=>dialog.close()
 dialog.onclose=()=>{
  revision++;clock++;clean();lock(false);clip=null;source=null;resume()
 }
}
$('gifOpen').onclick=()=>{
 const wasPlaying=run
 pause(true)
 try{openGif(encode(),title(),()=>pause(!wasPlaying),t/+$('speed').value)}
 catch(err){pause(!wasPlaying);$('message').textContent='GIF · '+err.message}
}
