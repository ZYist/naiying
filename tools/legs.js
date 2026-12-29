// Lengths are measured between the holes in each leather piece.
const legs = [
  {side:'L', hip:[141,196], thigh:33, shin:31},
  {side:'R', hip:[183,196], thigh:39, shin:36}
]

// Keep the pelvis within reach even at the manual lean limits.
function constrainPelvis(root, body) {
  let slack=Infinity
  for (const {side,hip,thigh,shin} of legs) {
    const [x,y]=body(hip), [ax,ay]=pivots['foot'+side]
    slack=Math.min(slack, y-ay+Math.sqrt((thigh+shin)**2-(ax-x)**2))
  }
  // Ease into full extension to avoid snapping the knees straight.
  if (slack<1) root[1]+=Math.exp(slack-1)-slack
}

function placeLegs(root,body,put,joints) {
  const angle=(a,b)=>Math.atan2(a[0]-b[0],b[1]-a[1])/rad
  for (const {side,hip,thigh,shin} of legs) {
    const a=body(hip), b=pivots['foot'+side]
    const dx=b[0]-a[0], dy=b[1]-a[1], d=Math.hypot(dx,dy)
    const along=(d*d+thigh*thigh-shin*shin)/(2*d)
    const bend=Math.sqrt(Math.max(0,thigh*thigh-along*along))
    // Both knees point towards screen left.
    const k=[a[0]+(dx*along-dy*bend)/d,a[1]+(dy*along+dx*bend)/d]
    put('thigh'+side,a,angle(a,k))
    put('shin'+side,k,angle(k,b))
    put('knee'+side,k)
    put('foot'+side,b)
    joints.push([root,a,k,b])
  }
}

function legPieces(part,far,near) {
  return legs.map(({side,thigh:u,shin:v})=>{
    const fill=side==='L'?far:near
    return part('shin'+side,`<path fill="${fill}" d="M-10 0 A10 10 0 0 1 10 0 Q10 13 5 ${v} a5 5 0 0 1 -10 0 Q-10 12 -10 0Z"/>`)+
      part('thigh'+side,`<path fill="${fill}" d="M-16 0 A16 16 0 0 1 16 0 Q16 14 11 ${u} a11 11 0 0 1 -22 0 Q-16 15 -16 0Z"/>`)
  }).join('')
}
