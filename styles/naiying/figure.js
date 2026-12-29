// Amber hide cutouts. Local coordinates follow the wrist, neck and ankle pivots.
function build(){
 seed=444;$('scene').innerHTML=paper(false)
 setStage($('background').value||defaultStage)
 const part=(id,svg)=>'<g id="'+id+'">'+svg+'</g>'
 const pin=(k=1)=>use('hub',0,0,k)
 const hide=(d,id='gold',stroke=1.35)=>`<path d="${d}" stroke-width="${stroke}" fill="url(#${id})"/><path d="${d}" fill="url(#pores)" opacity=".53" stroke="none"/>`
 const foot=`<path d="M-5 -3Q-8 4 -31 8Q-43 9 -40 16Q-39 21 -24 19L5 17Q14 14 5 -3Z" fill="#050504" stroke="#140e09"/><path stroke="#845129" fill="none" stroke-width=".75" d="M-33 18Q-33 13 -29 12M-26 18Q-26 13 -22 12"/>${pin(.6)}`
 const hand=`<path fill="#050504" stroke="#140e09" d="M3 -8Q-7 -8 -12 -13C-18 -17 -21 -12 -14 -6L-22 -6C-28 -6 -28 -1 -23 0C-30 0 -29 5 -23 6C-26 11 -19 13 -14 11L4 8Z"/><path d="M-24 0L-15 0M-23 6L-15 5M-15 -6L-11 -5" fill="none" stroke="#765034" stroke-width=".83"/>${pin(.92)}`
 $('puppet').innerHTML=`<defs>
 <linearGradient id="gold" x1=".05" y1=".1" x2=".92" y2=".74"><stop stop-color="#ef9402"/><stop offset=".16" stop-color="#ffcf08"/><stop offset=".54" stop-color="#ffe42a"/><stop offset=".85" stop-color="#ffd316"/><stop offset="1" stop-color="#f6b205"/></linearGradient>
 <linearGradient id="ochre" x2=".16" y2="1"><stop stop-color="#e88b00"/><stop offset=".6" stop-color="#ffca04"/><stop offset="1" stop-color="#db8104"/></linearGradient>
 <linearGradient id="ivory" x1=".1" y1=".1" x2=".7" y2="1"><stop stop-color="#fff6de"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#fff5d6"/></linearGradient>
 <pattern id="pores" width="103" height="99" patternUnits="userSpaceOnUse">
 ${repeat(2,i=>`<path d="${repeat(1080,()=> 'M'+(rnd()*103).toFixed(1)+' '+(rnd()*99).toFixed(1)+'l'+(rnd()*1.7).toFixed(1)+' -.3')}" fill="none" stroke="${i?'#873908':'#fffede'}" stroke-width=".42" stroke-opacity=".41"/>`)}
 ${repeat(38,i=>`<ellipse cx="${~~(rnd()*103)}" cy="${~~(rnd()*99)}" rx="${(4+rnd()*10).toFixed(1)}" ry="${(2+rnd()*6).toFixed(1)}" fill="${i%2?'#f87d05':'#fffcdb'}" fill-opacity=".093" stroke="none"/>`)}
 </pattern>
 <g id="hub" stroke-width=".7"><circle r="3.45" fill="#52280d"/><circle r="2.35" stroke="none" fill="#f8ce72"/><circle r="1.15" fill="#251308"/></g>
 </defs>
 ${legPieces(part,'url(#ochre)','url(#gold)')}
 ${part('footL',foot)}${part('footR',at(0,0,1.04,foot,-7))}
 ${part('kneeL',pin(.58))}${part('kneeR',pin(.61))}
 ${part('far',hide('M10 -5Q-19 -2 -37 39Q-38 52 -23 49Q0 14 15 15Z','ochre'))}
 ${part('chest',hide('M-25 -139Q-27 -121 -44 -95Q-62 -63 -48 -41Q2 -12 51 -45Q62 -68 28 -139Z'))}
 ${part('torso',hide('M-52 -66Q-66 -9 -26 7Q22 24 49 -2Q68 -23 55 -69Q2 -43 -52 -66Z'))}
 ${part('belly',hide('M-33 27C-46 11 -43 -18 -25 -46Q-15 -61 4 -46C24 -31 53 -4 35 11Q22 23 -19 29Q-29 30 -33 27Z','ivory',.8))}
 ${part('farEye','<ellipse rx="6.5" ry="7.4" fill="#92b451" stroke-width=".8"/><ellipse cx="-1" cy="1.5" rx="5" ry="5.6" fill="#090904" stroke="none"/>'+shutter('farLid','#ffda21'))}
 ${part('head',hide('M-29 3C-23 -11 -28 -20 -35 -28Q-37 -30 -36 -34L-31 -48C-27 -58 -17 -64 -5 -63C14 -63 24 -49 29 -33L38 -4Q8 10 -29 3Z')+'<path d="M-36 -31Q-31 -32.6 -20 -31Q-27 -30.5 -35 -29.8Z" fill="#100b05" stroke="none"/>')}
 ${part('eyes','<ellipse rx="8.5" ry="7.6" fill="#92b451" stroke="#434321" stroke-width=".95"/><circle cx="2.35" cy="1" r="4.45" fill="#030401" stroke="#dfda89" stroke-width=".45"/>'+shutter('lid','#ffda21'))}
 ${part('knot',pin(1.06))}
 ${part('farHand',at(0,0,.77,hand,-64))}
 ${part('upper',hide('M-13 -3C-12 -18 13 -18 16 -4Q21 13 11 36C7 45 -12 43 -14 32Z')+pin(.84))}
 ${part('fore',hide('M-50 7Q-31 -2 -8 -10C9 -16 19 5 2 13Q-16 23 -43 26Z')+pin(.85))}
 ${part('palm',hand)}`
}
for(let id of ['rods','land','lighting','drag'])$(id).onchange=draw
$('anchors').onchange=draw
function marks(m){
 return [['knot','主签 · 颈根',660,146],['farHand','远手签 · 腕',182,381],['palm','近手签 · 腕',188,160]].map(([key,name,tx,ty])=>{
 const [x,y]=m[key]
 return `<g stroke="#932d1c"><path d="M${x} ${y}L${tx} ${ty}" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="12" fill="none"/><rect x="${tx-66}" y="${ty-19}" width="132" height="38" rx="6" fill="#681d17"/><text x="${tx}" y="${ty+6}" font-family="sans-serif" font-size="18" text-anchor="middle" stroke="none" fill="white">${name}</text></g>`
 }).join('')
}
