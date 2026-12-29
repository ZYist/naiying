const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const rot=(n,d)=>repeat(n,i=>`<path transform="rotate(${360*i/n})" d="${d}"/>`)
const at=(x,y,k,s,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`
const use=(id,x=0,y=0,k=1,r=0)=>at(x,y,k,'<use href="#'+id+'"/>',r)
const snow=rot(8,'M0 -3Q-3 -6 0 -10Q3 -6 0 -3Z')+'<circle r="1.5"/>'
const wheel=rot(12,'M-1 -11L-2 -15Q0 -18 2 -15L1 -11Z')
const leaf='<path d="M-8 0Q-1 -6 8 0Q1 6 -8 0Z"/>'
let seed=444
const rnd=()=> (seed=seed*16807%2147483647)/2147483647
const mountain=(base,peaks,col)=>`<path d="M0 ${base} ${peaks}V585H0Z" fill="#${col}"/>`
function paper(){
return `<defs>
<radialGradient id="lampLight" cx=".51" cy=".47" r=".65"><stop stop-color="#fffbd6"/><stop offset=".38" stop-color="#ffe7a0"/><stop offset=".74" stop-color="#efac51"/><stop offset="1" stop-color="#91411d"/></radialGradient>
<linearGradient id="wash" x2="0" y2="1"><stop stop-color="#ffeb9e" stop-opacity="0"/><stop offset=".7" stop-color="#ffde88" stop-opacity=".8"/></linearGradient>
<pattern id="fiber" width="132" height="132" patternUnits="userSpaceOnUse">
<path stroke="#4c2513" stroke-width=".42" opacity=".29" d="${repeat(44,i=>'M0 '+i*3+'h132M'+i*3+' 0v132')}"/>
${repeat(2,i=>`<path stroke="${i?'#391006':'#fffbe2'}" opacity=".32" stroke-width=".64" d="${repeat(780,()=> 'M'+~~(rnd()*132)+' '+~~(rnd()*132)+'l'+~~(rnd()*8-3)+' '+~~(rnd()*5-2))}"/>`)}
</pattern>
<pattern id="key" width="48" height="24" patternUnits="userSpaceOnUse"><path fill="none" stroke="#db8d36" stroke-width="3" d="M0 21H43V3H13V12H33M2 0V24"/></pattern>
<pattern id="screen" width="28" height="28" patternUnits="userSpaceOnUse"><path fill="none" stroke="#451716" stroke-width="4" d="M14 0L28 14L14 28L0 14ZM0 0H28V28H0Z"/></pattern>
<g id="lantern" stroke="#451110" stroke-width="3">
<path d="M0 0V96M0 171V245M-4 215V246M4 215V246" stroke-width="2"/>
<rect x="-23" y="76" width="46" height="111" rx="4" fill="#481410"/>
<rect x="-52" y="88" width="104" height="87" rx="38" fill="#bd3414"/>
<ellipse cy="131" rx="34" ry="43" fill="#ee6314"/><ellipse cy="131" rx="17" ry="43" fill="#fb9f22"/>
<path d="M-23 81H23M-23 182H23" stroke="#e59334"/>
<circle cy="131" r="24" fill="#7e170c"/><g fill="#fff0a8" stroke="none">${at(0,131,2,snow)}</g>
<path d="M0 185l7 12-7 12-7-12Z" fill="#cf3513"/></g>
<g id="cloud" fill="none" stroke="#b5652a" stroke-width="2.4" stroke-linecap="round"><path d="M0 2H110C138 2 136 -24 119 -22Q110 -47 88 -31Q73 -80 36 -52C11 -35 43 -9 55 -29Q61 -44 45 -40M17 -11H103Q123 -11 104 -19M-42 14H78M60 -46Q77 -40 75 -22H52"/></g>
<g id="bamboo" fill="#311519"><path d="M0 320Q39 180 8 0Q50 157 17 320ZM16 232Q40 134 115 43Q54 130 23 246Z"/>
${repeat(6,i=>at(i%2?92-i*10:19,i*32+46,1-i*.05,repeat(5,j=>`<path transform="rotate(${j*30-64})" d="M0 0Q50 -30 92 6Q46 -9 0 0Z"/>`),i%2?-19:23))}</g>
<g id="corner"><path d="M0 0H270L0 186Z" fill="url(#screen)"/><path d="M0 0H258L228 24H102L28 87V152L0 180Z" fill="#321314"/>
<path d="M0 183L243 14M0 169L215 18" stroke="#361214" stroke-width="6"/><circle cx="58" cy="47" r="32" fill="#441314"/><g fill="#f3b74d">${at(58,47,2.7,snow)}</g></g>
</defs>
<rect width="900" height="660" fill="url(#lampLight)"/>
<g id="landscape">
<g opacity=".48">${use('cloud',192,226,.8)}${use('cloud',623,174,1.03)}${use('cloud',669,274,.56)}</g>
<g opacity=".52">
${mountain(377,'L80 350L110 364L166 327L180 331L233 294L246 300L257 290L312 354L350 345L471 432L604 355L653 319L675 330L752 282L844 335L900 292','c7843b')}
<rect y="289" width="900" height="142" fill="url(#wash)"/>
${mountain(337,'Q100 365 180 416L225 405Q300 434 362 462L510 490L688 408L704 410L787 366L820 371L900 329','a85d2a')}
<rect y="350" width="900" height="208" fill="url(#wash)"/></g>
<path d="M0 487Q190 443 313 510T629 492Q764 430 900 462V595H0Z" fill="#a76028" opacity=".29"/>
${repeat(35,i=>`<path d="M${~~(rnd()*900)} ${480+~~(rnd()*95)}h${~~(rnd()*95)}" stroke="#ffe9a4" opacity=".65" stroke-width="2"/>`)}
${repeat(2,i=>`<g transform="translate(${900*i} 0) scale(${i?-1:1} 1)">
${use('lantern',165,22,1.02)}
<g opacity=".58">${use('bamboo',50,273,1)}</g>
<path d="M0 500L104 512L128 486L147 505L191 518L220 552L294 580H0Z" fill="#50211b"/>
<path d="M125 500L140 510L117 550M162 534L184 537L208 560" fill="none" stroke="#a65c24" stroke-width="4"/>
${at(141,560,1,repeat(7,j=>`<path fill="#301616" transform="rotate(${j*18-42})" d="M0 0Q-34 -55 9 -98Q-17 -46 0 0Z"/>`))}
</g>`)}
</g>
<g id="canes" stroke="#2d1414" stroke-width="3.5" opacity=".85">${repeat(3,i=>`<g id="stick${i}"><path d="M0 0V500"/><path d="M0 0V24" stroke-width="6"/></g>`)}</g>
<g id="puppet" stroke="#301110" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.85" style="mix-blend-mode:multiply"></g>
<g id="frame">
${repeat(2,i=>`<g transform="translate(${i*900} 0) scale(${i?-1:1} 1)">${use('corner',0,21)}<rect width="35" height="660" fill="#301112"/><path d="M42 0V660" stroke="#441715" stroke-width="5"/></g>`)}
<path fill="#301112" d="M0 0H900V40H0ZM0 584H900V660H0Z"/><rect width="900" y="8" height="24" fill="url(#key)"/><rect width="900" y="612" height="24" fill="url(#key)"/>
<path stroke="#b46624" stroke-width="3" d="M0 39H900M0 600H900M0 648H900"/>
<path stroke="#4b1512" stroke-width="5" d="M0 576H900M0 47H900"/>
</g>
<rect width="900" height="660" fill="url(#fiber)" opacity=".46" pointer-events="none"/>`
}
