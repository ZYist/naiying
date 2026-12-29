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
<radialGradient id="lampLight" cx=".51" cy=".47" r=".68"><stop stop-color="#fffef4"/><stop offset=".38" stop-color="#ffefc2"/><stop offset=".74" stop-color="#daa363"/><stop offset="1" stop-color="#5c291a"/></radialGradient>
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
<defs>
<filter id="focus" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feDropShadow dx="1.5" dy="2.1" stdDeviation="2.7" flood-color="#632c0b" flood-opacity=".32"/><feGaussianBlur id="soften" stdDeviation=".32"/></filter>
<radialGradient id="bloom"><stop stop-color="#fff9e3"/><stop offset="1" stop-color="#fff7dc" stop-opacity="0"/></radialGradient>
<linearGradient id="wood"><stop stop-color="#361711"/><stop offset=".5" stop-color="#764027"/><stop offset="1" stop-color="#260f0a"/></linearGradient>
</defs>
<g id="landscape" opacity=".56">
<g opacity=".52">
${mountain(377,'L80 350L110 364L166 327L180 331L233 294L246 300L257 290L312 354L350 345L471 432L604 355L653 319L675 330L752 282L844 335L900 292','c7843b')}
<rect y="289" width="900" height="142" fill="url(#wash)"/>
${mountain(337,'Q100 365 180 416L225 405Q300 434 362 462L510 490L688 408L704 410L787 366L820 371L900 329','a85d2a')}
<rect y="350" width="900" height="208" fill="url(#wash)"/></g>
<path d="M0 487Q190 443 313 510T629 492Q764 430 900 462V595H0Z" fill="#a76028" opacity=".29"/>
${repeat(35,i=>`<path d="M${~~(rnd()*900)} ${480+~~(rnd()*95)}h${~~(rnd()*95)}" stroke="#ffe9a4" opacity=".65" stroke-width="2"/>`)}
${repeat(2,i=>`<g transform="translate(${900*i} 0) scale(${i?-1:1} 1)">
${use('lantern',128,14,.81)}
<g opacity=".46">${use('bamboo',28,292,.96)}</g>
<path d="M0 500L104 512L128 486L147 505L191 518L220 552L294 580H0Z" fill="#50211b"/>
<path d="M125 500L140 510L117 550M162 534L184 537L208 560" fill="none" stroke="#a65c24" stroke-width="4"/>
${at(91,560,.86,repeat(7,j=>`<path fill="#301616" transform="rotate(${j*18-42})" d="M0 0Q-34 -55 9 -98Q-17 -46 0 0Z"/>`))}
</g>`)}
</g>
<ellipse id="glow" cx="449" cy="290" rx="403" ry="347" fill="url(#bloom)" opacity=".33"/>
<ellipse id="pool" cx="445" cy="569" rx="114" ry="8" fill="#703206" opacity=".17"/>
<g id="canes" stroke="#31160d" opacity=".94" stroke-linecap="round">${repeat(3,i=>`<g id="stick${i}"><path d="M0 0V500" stroke-width="${i?3.5:4.8}"/><path d="M0 0V10" stroke-width="5"/><path stroke="#cb975c" opacity=".53" stroke-width=".85" d="M-.62 12V500"/></g>`)} </g>
<g id="puppet" opacity=".98" stroke="#492004" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.3" filter="url(#focus)"></g>
<use href="#canes" opacity=".16" id="showThrough"/>
<g id="frame" fill="#35160d">
<path fill-rule="evenodd" d="M0 0H900V660H0ZM27 26V590H873V26Z"/>
<path stroke="#ca8442" stroke-width="1.8" fill="none" d="M13 13H887V603H13ZM0 645H900"/>
<path stroke="#6f3517" stroke-width="3" d="M0 578H900M0 34H900"/>
<rect x="18" y="612" width="864" height="24" fill="url(#key)" opacity=".64"/>
</g>
<rect width="900" height="660" fill="url(#fiber)" opacity=".52" pointer-events="none"/>`
}
