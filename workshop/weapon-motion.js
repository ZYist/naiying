// A = the brass ring, B = the guard, C = the tip. Coordinates live on the
// 1140 × 660 screen. Angles are clockwise from the right, in radians here.
// The actor supplies the initial pose. Only rod inputs survive the release.
const swingSamples=new WeakSet()
function isSwingSample(p){return swingSamples.has(p)}
function swordTrials({initial, gripOffset, span, length, mountAngle=77}) {
  const release = 182, first = 166, last = 261, fps = 30, floor = 556
  const deg = Math.PI / 180, distance = (p,q) => Math.hypot(p[0]-q[0],p[1]-q[1])
  const sum = (p,q) => [p[0]+q[0],p[1]+q[1]]
  const offset = (p,a,r) => sum(p,[r*Math.cos(a),r*Math.sin(a)])
  const limit = n => Math.max(0,Math.min(1,n))
  const ease = n => limit(n)**2*(3-2*limit(n))
  const start = initial[initial.length-1], a0 = start[2]*deg
  const base = offset(start,a0,-gripOffset)
  const bend = mountAngle*deg, endShaft = 143*deg
  const gravity = 7200, damping = 3, pendulum = length*2/3
  // Hermite strokes in nominal frame units, with position and velocity at
  // each knot. Subtracting support acceleration accounts for the moving eye.
  function stroke(keys,t){
    const i = keys.findIndex(k=>k[0]>t)
    const l=keys[i<0?keys.length-2:i-1],r=keys[i<0?keys.length-1:i]
    const dt=r[0]-l[0], u=(t-l[0])/dt
    const p=[],acc=[]
    for(let j=1;j<3;j++){
      const v=l[j+2]*dt, w=r[j+2]*dt, d=r[j]-l[j]
      const b=3*d-2*v-w,c=v+w-2*d
      p.push(l[j]+u*(v+u*(b+c*u)))
      acc.push((2*b+6*c*u)/(dt*dt))
    }
    return {p,acc}
  }
  const tail = [[0,...base,0,0],[8,490,304,11,-2],[16,580,258,8,-9],
    [26,613,177,-1,0],[34,583,247,-4,14],[40,570,floor-length,0,16],[72,570,floor-length+512,0,16]]
  // Relative reach of the second operator, projected onto the fixed span.
  // This path is the input. No sword angle or tip keyframes are played.
  const guard = [[0,span*Math.cos(a0),span*Math.sin(a0),0,0],
    [8,6,-61,-8,-1],[16,-55,-24,-3.3,7.4],[23,-52,32,4.2,6.9],
    [31,-20,58,3.6,1.3],[40,0,61,0,0]]
  const unwrap=(a,b)=>b+Math.atan2(Math.sin(a-b),Math.cos(a-b))
  function run(mode, duration=40, aim=570, trim=0, bias=0) {
    if(!['pair','fixed','free'].includes(mode))throw Error('未知控剑机构')
    const hz=fps*40/duration
    function command(t){
      const {p,acc}=stroke(tail,t)
      const dx=aim-570+trim
      p[0]+=dx*ease(t/36)
      if(t<36)acc[0]+=dx*(6-12*t/36)/(36*36)
      return {p,ax:acc[0]*hz*hz,ay:acc[1]*hz*hz}
    }
    function rod(t) {
      return a0+bend+(endShaft-a0-bend)*ease(t/36)
    }
    function accel(t,a,w) {
      const {ax,ay}=command(t)
      return ((gravity-ay)*Math.cos(a)+ax*Math.sin(a))/pendulum-damping*w
    }
    function relativeGuard(t){
      const {p:[dx,dy]}=stroke(guard,Math.min(40,t))
      // B is independently commanded. Enforce the rigid eye spacing even
      // when the second operator introduces a lateral error on descent.
      const x=dx+bias*ease((t-25)/15), s=span/Math.hypot(x,dy)
      return [x*s,dy*s]
    }
    function advance(t,dt,a,w) {
      if(mode==='fixed')return [rod(t+dt)-bend,0]
      if(mode==='pair'){
        const [x,y]=relativeGuard(t+dt)
        return [unwrap(Math.atan2(y,x),a),0]
      }
      // Midpoint integrator. Avoid sampling the previous segment's endpoint.
      const h=dt/hz, wm=w+accel(t+dt*1e-6,a,w)*h/2
      return [a+h*wm,w+h*accel(t+dt/2,a+h*w/2,wm)]
    }
    function pose(f,A,a,t,w){
      const B=mode==='pair'&&f>=release?sum(A,relativeGuard(t)):offset(A,a,span)
      const C=offset(A,a,length)
      const shaft=mode==='fixed'?(f<release?a+bend:rod(t)):Math.atan2(580-A[1],506-A[0])
      const second=Math.atan2(580-B[1],642-B[0])
      return {f,A,B,C,a,shaft,second,w,turn:(a-a0)/deg}
    }
    const frames=initial.map(([x,y,r],k)=>pose(first+k,offset([x,y],r*deg,-gripOffset),r*deg,0,0))
    let a=a0,w=0,impact=null
    const steps=32, dt=40/(duration*steps)
    for(let f=release+1; f<=last; f++){
      for(let k=0;k<steps&&!impact;k++){
        const t=((f-release-1)*steps+k)*dt
        const [next,v]=advance(t,dt,a,w)
        if(command(t+dt).p[1]+length*Math.sin(next)>=floor-1e-9){
          // Localise the first crossing in the actual stroke. No tip snap,
          // horizontal correction or angle reset at impact. Stop the rods
          // and assume an inelastic contact with a rigid stage lip.
          let lo=0,hi=dt
          for(let j=0;j<32;j++){
            const mid=(lo+hi)/2, angle=advance(t,mid,a,w)[0]
            if(command(t+mid).p[1]+length*Math.sin(angle)<floor)lo=mid
            else hi=mid
          }
          ;[a,w]=advance(t,hi,a,w)
          impact=pose(f,command(t+hi).p,a,t+hi,w)
          impact.at=release+(t+hi)*duration/40
          impact.miss=impact.C[0]-aim
        }else{a=next;w=v}
      }
      const t=(f-release)*40/duration
      frames.push(impact?{...impact,f,w:0}:pose(f,command(t).p,a,t,w))
    }
    if(!impact)throw Error('未触地')
    if(mode==='free')for(const q of frames)if(q.f>=release){
      Object.freeze(q.A);Object.freeze(q);swingSamples.add(q)
    }
    return {mode,frames,aim,duration,trim,impact,bias}
  }
  // Practise at normal tempo only. Translate the stroke gradually, never
  // force an endpoint. At other tempos the nominal trim stays unchanged.
  function train(mode,aim=570) {
    let x=0
    for(let i=0;i<9;i++){
      const e=run(mode,40,aim,x).impact.miss
      if(Math.abs(e)<.002) break
      const m=run(mode,40,aim,x+1).impact.miss-e
      if(Math.abs(m)<.05)break
      x-=Math.max(-70,Math.min(70,e/m))
    }
    return x
  }
  return {run,train,first,last,release,floor,deg,span,length,gripOffset,fps,gravity,damping,pendulum,distance}
}
if(typeof module!=='undefined')module.exports=swordTrials
