// A small GIF89a writer for the offline studio. Reserve index 0 for transparency.
// Use one palette for the loop so colours don't flicker between adjacent frames.
function gifPalette(samples){
 const hist=new Uint32Array(32768)
 const bin=(r,g,b)=>(r>>3)<<10|(g>>3)<<5|(b>>3)
 for(const pixels of samples){
  for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]>=128)hist[bin(pixels[i],pixels[i+1],pixels[i+2])]++
 }
 const colors=[]
 for(let i=0;i<hist.length;i++)if(hist[i])colors.push([(i>>10)*8+4,((i>>5)&31)*8+4,(i&31)*8+4,Math.sqrt(hist[i])])
 if(!colors.length)colors.push([0,0,0,1])
 function box(points){
  const means=[0,0,0],squares=[0,0,0]
  let weight=0
  for(const p of points){
   weight+=p[3]
   for(let i=0;i<3;i++){means[i]+=p[i]*p[3];squares[i]+=p[i]*p[i]*p[3]}
  }
  const variance=squares.map((v,i)=>(v-means[i]*means[i]/weight)*[.9,1.2,.7][i])
  const score=points.length>1?Math.max(...variance):0
  return {points,score,axis:variance.indexOf(score),weight,rgb:means.map(v=>Math.round(v/weight))}
 }
 const boxes=[box(colors)]
 while(boxes.length<255){
  const b=boxes.reduce((a,x)=>a.score>x.score?a:x)
  if(!b.score)break
  const p=b.points.sort((a,c)=>a[b.axis]-c[b.axis])
  let n=0,total=0
  while(n<p.length-1&&total<b.weight/2)total+=p[n++][3]
  boxes.splice(boxes.indexOf(b),1,box(p.slice(0,n)),box(p.slice(n)))
 }
 const table=new Uint8Array(768),lut=new Uint8Array(32768)
 boxes.forEach((b,i)=>table.set(b.rgb,3*(i+1)))
 function index(pixels){
  const result=new Uint8Array(pixels.length/4)
  for(let i=0;i<pixels.length;i+=4){
   if(pixels[i+3]<128)continue
   const r=pixels[i],g=pixels[i+1],b=pixels[i+2],key=bin(r,g,b)
   if(!lut[key]){
    let min=Infinity
    for(let j=3;j<=boxes.length*3;j+=3){
     const d=2*(r-table[j])**2+3*(g-table[j+1])**2+(b-table[j+2])**2
     if(d<min){min=d;lut[key]=j/3}
    }
   }
   result[i/4]=lut[key]
  }
  return result
 }
 return {table,index}
}
function gifWriter(width,height,palette){
 const parts=[]
 const word=n=>[n&255,n>>8]
 const bytes=(...v)=>parts.push(Uint8Array.from(v))
 const ascii=s=>parts.push(new TextEncoder().encode(s))
 ascii('GIF89a')
 bytes(...word(width),...word(height),247,0,0)
 parts.push(palette.table)
 bytes(33,255,11);ascii('NETSCAPE2.0');bytes(3,1,0,0,0)
 // GIF LZW codes are packed low bits first. The decoder adds its first
 // dictionary entry one output code later than the encoder.
 function imageData(data){
  const out=[],dict=new Map()
  let bits=9,next=258,pending=0,count=0
  function emit(code){
   pending|=code<<count;count+=bits
   while(count>=8){out.push(pending&255);pending>>>=8;count-=8}
   if(next===1<<bits&&bits<12)bits++
  }
  emit(256)
  let prefix=data[0]
  for(let i=1;i<data.length;i++){
   const value=data[i],key=(prefix<<8)|value,found=dict.get(key)
   if(found!==undefined){prefix=found;continue}
   emit(prefix)
   if(next<4096)dict.set(key,next++)
   else {emit(256);bits=9;next=258;dict.clear()}
   prefix=value
  }
  emit(prefix);emit(257)
  if(count)out.push(pending&255)
  const stream=new Uint8Array(out.length+Math.ceil(out.length/255)+2)
  let pos=0
  stream[pos++]=8
  for(let i=0;i<out.length;i+=255){
   const block=out.slice(i,i+255)
   stream[pos++]=block.length
   stream.set(block,pos);pos+=block.length
  }
  parts.push(stream)
 }
 let lastFrame,lastControl,firstClear
 function add(pixels,delay){
  const indices=palette.index(pixels)
  const clear=indices.includes(0)
  // Disposal belongs to the preceding frame. Erase its entire rectangle
  // before compositing a frame with holes, including at the loop boundary.
  if(!lastControl)firstClear=clear
  else if(clear)lastControl[3]=9
  // On opaque stages, skip unchanged pixels. Transparent stickers instead
  // restore the full canvas between frames, preventing trails.
  let coded=indices
  if(lastFrame&&!clear){
   coded=indices.slice()
   for(let i=0;i<coded.length;i++)if(indices[i]===lastFrame[i])coded[i]=0
  }
  lastFrame=clear?null:indices
  bytes(33,249,4,clear?9:5,...word(delay),0,0)
  lastControl=parts.at(-1)
  bytes(44,0,0,0,0,...word(width),...word(height),0)
  imageData(coded)
 }
 function finish(){
  if(firstClear)lastControl[3]=9
  return new Blob([...parts,Uint8Array.of(59)],{type:'image/gif'})
 }
 return {add,finish}
}
