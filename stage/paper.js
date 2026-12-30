const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const rot=(n,d)=>repeat(n,i=>`<path transform="rotate(${360*i/n})" d="${d}"/>`)
const at=(x,y,k,s,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`
const use=(id,x=0,y=0,k=1,r=0)=>at(x,y,k,'<use href="#'+id+'"/>',r)
const snow=rot(8,'M0 -3Q-3 -6 0 -10Q3 -6 0 -3Z')+'<circle r="1.5"/>'
const wheel=rot(12,'M-1 -11L-2 -15Q0 -18 2 -15L1 -11Z')
const leaf='<path d="M-8 0Q-1 -6 8 0Q1 6 -8 0Z"/>'
let seed=444
const rnd=()=> (seed=seed*16807%2147483647)/2147483647

// A single catalogue feeds the workshop, SVG export and video renderer.
// Palette order: lamp, silk, falloff, outer edge.
const stages=[
 {id:'garden',name:'花园戏台',colors:['fffadf','ffefbf','efba72','924125'],draw:garden},
 {id:'temple',name:'云山古寺',colors:['ffffef','e9f1dc','95bba6','2f6263'],draw:temple},
 {id:'pond',name:'荷塘月色',colors:['fff9da','b7d3c9','428097','162f4e'],draw:pond},
 {id:'study',name:'书斋灯火',colors:['fff4ce','ffe0a1','d28248','732722'],draw:study},
 {id:'pass',name:'边关落日',colors:['fff5cd','ffd994','de7649','802633'],draw:passScene},
 {id:'silk',name:'素绢影窗',colors:['fffdf0','fff0c8','eec692','98512b'],draw:()=>''}
]
const defaultStage=stages[0].id
const stageById=id=>stages.find(s=>s.id===id)
const reflect=(s)=>'<g transform="translate(900 0) scale(-1 1)">'+s+'</g>'
const pair=s=>s+reflect(s)
function paper(folk){
 const puppet=folk?`<g id="canes" stroke="#2d1414" stroke-width="3.5" opacity=".85">${repeat(3,i=>`<g id="stick${i}"><path d="M0 0V500"/><path d="M0 0V24" stroke-width="6"/></g>`)}</g>
<g id="puppet" stroke="#301110" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.85" opacity=".968" filter="url(#focus)"></g>
`:`<g id="canes" stroke="#31160d" opacity=".94" stroke-linecap="round">${repeat(3,i=>`<g id="stick${i}"><path d="M0 0V500" stroke-width="${i?3.5:4.8}"/><path d="M0 0V10" stroke-width="5"/><path stroke="#cb975c" opacity=".53" stroke-width=".85" d="M-.62 12V500"/></g>`)} </g>
<g id="puppet" opacity=".98" stroke="#492004" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.3" filter="url(#focus)"></g>
<use href="#canes" opacity=".16" id="showThrough"/>
`
 return `<defs>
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
<filter id="focus" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feDropShadow dx="1.5" dy="2.1" stdDeviation="2.7" flood-color="#632c0b" flood-opacity=".32"/><feGaussianBlur id="soften" stdDeviation=".32"/></filter>
<radialGradient id="bloom"><stop stop-color="#fff9e3"/><stop offset="1" stop-color="#fff7dc" stop-opacity="0"/></radialGradient>

 <pattern id="brocade" width="52" height="32" patternUnits="userSpaceOnUse">
 <path fill="none" stroke="#bf783c" stroke-width="1.8" d="M0 16L13 3H39L52 16L39 29H13ZM6 16L15 7H37L46 16L37 25H15Z"/>
 <g fill="#e8a855">${at(26,16,.77,snow)}<circle r="2.7" cy="16"/></g></pattern>
 <g id="bracket">
 <path fill="#471a13" d="M0 0H160L141 10H103Q97 34 82 29Q85 48 66 46L46 66Q48 85 29 82Q34 97 10 103V141L0 160Z"/>
 <path fill="none" stroke="#ca8440" stroke-width="2.6" d="M5 121V71Q18 51 30 68Q36 74 23 76Q13 76 17 65M121 5H71Q51 18 68 30Q74 36 76 23Q76 13 65 17M5 54V5H54L5 54Z"/>
 <g fill="#e7a449">${at(38,38,2.2,snow)}${at(13,13,.7,snow)}</g></g>
 </defs>
 <g id="backdrop"></g>
 <ellipse id="glow" cx="448" cy="290" rx="403" ry="347" fill="url(#bloom)" opacity=".28"/>
 <ellipse id="pool" cx="445" cy="569" rx="114" ry="8" fill="#703206" opacity=".17"/>
 ${puppet}
 <g id="overstage"></g>
 <g id="frame">
 <path fill="#331315" fill-rule="evenodd" d="M0 0H900V660H0ZM28 33V584H872V33Z"/>
 <path fill="none" stroke="#b26a32" stroke-width="2" d="M8 8H892V599H8ZM24 29H876V589H24ZM0 653H900"/>
 <path fill="none" stroke="#6e291b" stroke-width="4" d="M0 576H900M0 40H900"/>
 <path d="M0 14H900V22H0ZM13 24V582H19V24ZM881 24V582H887V24Z" fill="#7e301e"/>
 ${pair(use('bracket',26,31))}
 <rect x="8" y="608" width="884" height="32" fill="url(#brocade)"/>
 <path stroke="#a05229" stroke-width="2" d="M0 604H900M0 645H900"/>
 </g>
 <rect width="900" height="660" fill="url(#fiber)" opacity=".48" pointer-events="none"/>`
}
function setStage(id){
 const stage=stageById(id)
 if(!stage)throw Error('未知幕景')
 const previous=seed
 seed=1952
 const stops=stage.colors.map((color,i)=>`<stop offset="${[0,.38,.74,1][i]}" stop-color="#${color}"/>`).join('')
 $('stage').dataset.scene=id
 $('background').value=id
 if(mountSet(stage)){
  prepareSet()
  tickSet(t)
  return
 }
 $('backdrop').innerHTML=`<defs><radialGradient id="lampLight" cx=".5" cy=".47" r=".68">${stops}</radialGradient></defs>
 <rect width="900" height="660" fill="url(#lampLight)"/>
 <g id="landscape" stroke-linejoin="round" stroke-linecap="round">${stage.draw()}</g>`
 seed=previous
}
function lightAt(time){
 const depth=typeof track==="function"?(track(time).depth||0):0,x=time/dur[act]*2*pi
 const on=$('lighting').checked&&!$('split').checked
 return [on?(setNow?setNow.settings.glow/100:1)*(.28+.09*Math.sin(3*x)+.04*Math.cos(11*x)):0,on?.31+1.45*depth:0,on?448+17*Math.sin(2*x):448]
}
const effects=[['glow','opacity'],['soften','stdDeviation'],['glow','cx']]
function light(t){let v=lightAt(t);effects.forEach(([id,k],j)=>$(id).setAttribute(k,v[j].toFixed(3)))}
function exportLight(copy){
 effects.forEach(([id,key],j)=>{
 let el=document.createElementNS(copy.namespaceURI,'animate')
 el.setAttribute('attributeName',key);el.setAttribute('dur',dur[act]/Number($('speed').value)+'s');el.setAttribute('repeatCount','indefinite')
 el.setAttribute('values',Array.from({length:dur[act]*30+1},(_,i)=>lightAt(i/30)[j].toFixed(3)).join(';'))
 copy.querySelector('#'+id).append(el)
 })
}
function updatePaths(t){
 tickSet(t)
 const visible=$('land').checked
 $('overstage').style.display=visible?'':'none'
 $('scene').lastElementChild.setAttribute('opacity',setNow?setNow.settings.grain/100:.48)
 for(const id of ['puppet','pool','showThrough'])if($(id))$(id).style.display=bare?'none':''
 light(t);$("canes").style.display=bare||$("split").checked||!$("rods").checked?"none":"";$("landscape").style.display=$("land").checked?"":"none";}
function exportPaths(copy){
 exportLight(copy)
 bakeSet(copy,frames[act],dur[act]/Number($('speed').value))
}
