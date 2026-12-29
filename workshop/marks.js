
function marks(m){
 return [['knot','主签 · 颈根',660,146],['farHand','远手签 · 腕',182,381],['palm','近手签 · 腕',188,160]].map(([key,name,tx,ty])=>{
 const [x,y]=m[key]
 return `<g stroke="#932d1c"><path d="M${x} ${y}L${tx} ${ty}" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="12" fill="none"/><rect x="${tx-66}" y="${ty-19}" width="132" height="38" rx="6" fill="#681d17"/><text x="${tx}" y="${ty+6}" font-family="sans-serif" font-size="18" text-anchor="middle" stroke="none" fill="white">${name}</text></g>`
 }).join('')
}
