// Reusable flat leather scenery. Leave the central field clear for both silhouettes.
function ridge(y,amplitude,color,alpha){
 let d='M0 586'
 for(let x=0;x<=920;x+=10){
  const h=.55+.28*Math.sin(x/62+y)+.18*Math.cos(x/24)+.12*rnd()
  d+='L'+x+' '+Math.round(y-amplitude*h)
 }
 return `<path d="${d}V586Z" fill="${color}" opacity="${alpha}"/>`
}
function waves(n,y,h,color){
 return `<path fill="none" stroke="${color}" stroke-width="1.6" opacity=".58" d="${repeat(n,()=>`M${~~(rnd()*880)} ${y+~~(rnd()*h)}h${6+~~(rnd()*75)}`)}"/>`
}
function roof(k=1){
 return at(0,0,k,`<g stroke="#441e1b" stroke-width="2">
 <path fill="#275151" d="M-109 0Q-63 9 -5 -44L0 -56L5 -44Q61 9 109 0L88 18L70 24H-70L-88 18Z"/>
 <path fill="none" stroke="#e5b264" d="M-105 3Q0 31 105 3M-85 16H85"/>
 ${pair(repeat(8,i=>`<path fill="none" stroke="#d79e59" stroke-width="1.25" d="M${i*4} ${-41+i*3.45}Q${5+i*6} -2 ${i*11} ${14-i*i*.16}"/>`))}
 <path fill="#9d3e24" d="M-80 20H80L70 32H-70Z"/>
 <path stroke="#f4bd65" stroke-width="3" stroke-dasharray="4 5" d="M-68 26H68"/>
 ${pair('<path fill="none" stroke-width="4" d="M67 -3Q98 5 111 -10Q117 -17 110 -20Q103 -22 104 -14M89 17V35"/><circle cx="89" cy="37" r="4" fill="#c97027"/>')}
 <circle cy="-53" r="5" fill="#e1a13c"/></g>`)
}
function rail(n){
 return `<g fill="#994024" stroke="#58221a" stroke-width="2">
 ${repeat(n,i=>at(i*45,0,1,`<path fill="none" stroke-width="3" d="M0 0H45V40H0ZM0 20L22.5 0L45 20L22.5 40Z"/><path d="M-4 -13H4V44H-4Z"/><circle cy="-15" r="5" fill="#ffd374"/>${at(22.5,20,1,snow)}`))}
 <path d="M-4 0V-6H${n*45}V0ZM-4 48V40H${n*45}V48Z"/></g>`
}
function blossom(x,y,k,r){
 return at(x,y,k,`<g fill="#b83221" stroke="#70201a" stroke-width=".9">${rot(5,'M0 0C-12 -7 -5 -15 0 -13C5 -15 12 -7 0 0Z')}</g>
 <g fill="#ffdb7a">${rot(5,'M0 -1L-1.5 -7L1.5 -7Z')}</g><circle r="2" fill="#69231a"/>`,r)
}
function plum(){
 return `<g fill="#582616">
 <path d="M15 576L68 465Q92 390 78 338Q32 255 74 208L88 221Q57 265 91 307L116 285L127 296L96 329Q113 373 116 423L92 487L78 579Z"/>
 <path d="M86 320Q139 241 171 247L197 219L230 204L200 226L181 256L143 270L121 303Z
 M93 212L109 218L91 218ZM70 287L20 257V232L58 261L66 232L109 188L122 148L117 192L81 230Z
 M133 265L151 226L146 200L163 230L151 257ZM175 251L205 255L228 240L247 239L223 246L211 264L169 258Z
 M106 390Q110 335 152 313L161 278L159 320L121 372ZM101 397Q124 340 179 329L196 299L217 286L230 279L200 305L184 339L130 364L107 426Z"/>
 <path fill="none" stroke="#bc7540" stroke-width="3" d="M53 556Q105 442 96 385L85 329M81 494Q125 373 84 311Q64 286 68 252M116 292L146 265L172 253"/>
 <g fill="#426142" stroke="#3a3722" stroke-width="1.1">
 ${[[42,237,20],[88,212,27],[124,180,-47],[140,194,73],[145,222,27],[168,230,-46],[200,205,69],[245,195,-31],[188,258,45],[212,272,74],[240,251,35],[104,308,-56],[137,282,70],[153,303,-55],[196,288,66],[154,352,-9],[177,308,-81],[213,312,40],[48,248,9]].map(([x,y,r])=>at(x,y,1.18,leaf,r)).join('')}
 </g>
 ${[[49,221],[75,226],[91,198],[113,185],[123,157],[146,207],[157,233],[180,243],[198,218],[230,204],[233,241],[200,260],[137,269],[116,304],[52,262],[158,343],[178,325],[206,299],[194,314],[137,356],[157,299],[227,281],[105,222]].map(([x,y])=>blossom(x,y,.66+rnd()*.58,rnd()*80)).join('')}
 </g>`
}
function rock(){
 return `<path fill="#35514a" stroke="#392023" stroke-width="3" fill-rule="evenodd" d="M0 0L8 -43L36 -68L30 -93L55 -127L85 -111L80 -75L99 -89L123 -69L104 -38L149 -56L179 0Z
 M43 -54Q55 -98 69 -75L59 -55Z M97 -68L113 -64L94 -49Z M83 -34L53 -21L71 -41Z"/>
 <path fill="none" stroke="#d4ae64" stroke-width="2.3" d="M16 -6L29 -43L44 -61M28 -5L42 -35L60 -49M40 -93L59 -115L74 -108M112 -27L144 -48L164 -9M86 -8L102 -22L120 -22M84 -71L75 -53"/>`
}
function herbs(count=8){
 return `<g fill="#253f36">${repeat(count,i=>at(0,0,.5+rnd()*.68,'<path d="M0 0Q-17 -60 12 -79Q1 -57 0 0Z"/>',i*140/count-69))}</g>`
}
function garden(){
 return `<g opacity=".29">
 ${ridge(483,122,'#bc7645',.7)}${ridge(534,96,'#986144',.7)}
 ${use('cloud',212,145,.75)}${use('cloud',619,202,.84)}
 <path d="M0 510Q130 462 310 515T620 523T900 488V590H0Z" fill="#8e7351"/>
 ${waves(75,503,66,'#fff1bf')}</g>
 <g opacity=".88">
 ${pair(use('lantern',165,31,.58))}
 ${at(756,275,.98,`<g fill="#a04023" stroke="#521915" stroke-width="2">
 ${repeat(4,i=>`<path d="M${-72+i*45} 20h10v245h-10Z"/>`)}
 <path fill="url(#screen)" d="M-72 30H73V87H-72Z"/>
 <path d="M-82 83H83V90H-82ZM-89 266H95V278H-89Z"/>
 <path fill="#2e5247" d="M-94 278H100L120 310H-130Z"/></g>
 ${roof()}${at(-66,209,1,rail(3))}${at(-44,85,.42,use('lantern'))}${at(44,85,.42,use('lantern'))}`)}
 ${at(0,498,1,rail(5))}${at(678,498,1,rail(5))}
 ${plum()}${at(25,577,1.05,rock())}
 ${reflect(at(12,578,.88,rock())+at(130,572,.96,herbs())+at(175,570,.67,herbs()))}
 ${at(58,577,.85,herbs())}${at(190,576,.75,herbs())}
 </g>`
}
function geese(x,y,k){
 return at(x,y,k,`<g fill="#3b3130">${repeat(6,i=>at(i*32,i<2?22-i*13:(i-2)*16,.8+rnd()*.52,'<path d="M-16 -5Q-7 -6 0 2Q8 -6 20 -4Q8 -3 0 7Q-6 -2 -16 -5Z"/>',-12))}</g>`)
}
function pine(){
 return `<path fill="#402724" d="M0 0Q-39 -70 26 -124L31 -162L8 -180L40 -170L47 -136L95 -154L115 -151L52 -124L1 -65L44 -79L78 -99L70 -79L5 -44L28 0Z"/>
 ${[[23,-183],[82,-164],[130,-157],[76,-104],[-15,-150]].map(([x,y])=>at(x,y,.7+rnd()*.65,`<path fill="#183f3a" d="M-45 0Q-48 -14 -24 -17Q-11 -36 9 -23Q24 -30 34 -16Q49 -17 49 -3Q14 5 -45 0Z"/>
 <path fill="none" stroke="#b9ab67" stroke-width="1.5" d="M-36 -6L-18 -12L-10 -10L0 -19L7 -12L24 -16L37 -8M-27 -4L-16 -6L-7 -5L7 -9L18 -6"/>`)).join('')}`
}
function temple(){
 return `<circle cx="224" cy="193" r="64" fill="#cf5734" opacity=".78"/>
 ${geese(162,161,.71)}
 ${ridge(470,265,'#49857e',.35)}
 ${ridge(531,209,'#397474',.42)}
 ${ridge(566,92,'#3c6761',.6)}
 <g opacity=".66">${repeat(5,i=>at(730,408-i*53,.82-i*.086,`<path fill="#63341e" d="M-60 17H60V110H-60Z"/>
 <path fill="none" stroke="#ffda98" stroke-width="6" d="M-41 36V62M-20 36V62M0 36V62M20 36V62M41 36V62"/>${roof()}`))}
 <path stroke="#381d16" stroke-width="4" d="M730 178V129"/><circle cx="730" cy="155" r="6"/></g>
 <g opacity=".64">${use('cloud',583,290,.91)}${use('cloud',155,287,.66)}</g>
 <path d="M0 394L164 423L231 502L327 577H0ZM900 332L820 405L749 447L673 470L625 550L550 579H900Z" fill="#26534c" opacity=".77"/>
 ${at(52,451,1.22,pine())}${at(15,580,1.35,rock())}${reflect(at(62,488,.67,pine())+at(3,578,1.3,rock()))}
 ${waves(32,534,36,'#e9e6b4')}`
}
function lotus(x,y,k,r=0){
 return at(x,y,k,`<g stroke="#68252e" stroke-width="1.6">
 <path d="M0 0Q-11 -32 0 -69Q23 -40 0 0Z" fill="#c93748"/>
 ${pair('<path d="M0 0Q-39 -11 -32 -56Q-4 -47 0 0Z" fill="#ef856f"/><path d="M0 0Q-46 1 -52 -32Q-21 -35 0 0Z" fill="#cb4949"/><path d="M0 -2Q-17 -6 -13 -52Q3 -43 0 -2Z" fill="#ffc091"/><path d="M0 0Q-30 12 -64 -8Q-15 -22 0 0Z" fill="#e87561"/>')}
 <path fill="#f1c66c" d="M-11 -7Q0 -14 11 -7L5 1H-5Z"/></g>`,r)
}
function pad(x,y,k,r){
 return at(x,y,k,`<path fill="#154e46" stroke="#122e32" stroke-width="2" d="M0 0L-36 -31Q-104 -28 -80 2Q-62 22 -42 16Q-6 33 19 19Q62 28 81 -2Q94 -32 40 -28Q15 -42 -13 -35Z"/>
 <path fill="none" stroke="#99b472" stroke-width="1.7" d="M0 0L-67 -14M-50 10L0 0L6 14M42 12L0 0L65 -10M25 -26L0 0L4 -26"/>`,r)
}
function willow(){
 return `<path fill="#302530" d="M0 191Q117 138 167 70L255 4H212L153 62L0 115Z"/>
 ${repeat(15,i=>{const h=125+rnd()*198
 return at(34+i*11,135-i*5.8,1,`<path d="M0 0Q28 70 2 ${h}" fill="none" stroke="#204244" stroke-width="2"/>
 <g fill="#234541">${repeat(11,j=>at(5+12*Math.sin(j*.28),j*h/11,.85,leaf,52+(j%2)*55))}</g>`,9-i)})}`
}
function pond(){
 return `<circle cx="705" cy="166" r="78" fill="#fff0b3" opacity=".95"/>
 <g opacity=".44">${use('cloud',627,194,.9)}${use('cloud',243,235,.8)}</g>
 ${ridge(450,133,'#194662',.49)}
 <path d="M0 417H900V588H0Z" fill="#307582" opacity=".56"/>
 ${waves(124,418,159,'#a9d4b3')}
 <path fill="none" stroke="#ffe3a3" stroke-width="2.5" opacity=".64" d="${repeat(18,i=>`M${650+rnd()*50} ${426+6*i}h${10+rnd()*72}`)}"/>
 <g fill="#1d3c48"><path d="M538 416Q698 241 896 373V425H811C773 303 654 332 626 425H538Z"/>
 <path fill="none" stroke="#1d3c48" stroke-width="5" d="M527 400Q698 217 899 357"/>
 ${repeat(13,i=>`<path d="M${555+i*26} ${278+(i-7)**2*1.79}v39" stroke="#1d3c48" stroke-width="5"/>`)}</g>
 ${willow()}
 <path fill="none" stroke="#1e4844" stroke-width="4" d="M113 587Q115 488 85 429M159 590Q217 511 208 476M760 588Q770 490 793 448M710 580L683 510"/>
 ${lotus(86,430,.91,-15)}${lotus(208,475,.62,7)}${lotus(791,449,1.06,14)}${lotus(683,510,.51,-8)}
 ${pad(103,533,1.22,10)}${pad(203,553,.91,-12)}${pad(737,562,1.26,5)}${pad(838,517,.98,-20)}
 ${pair(at(14,575,.9,herbs()))}`
}
function drape(){
 return `<g stroke="#521118" stroke-width="3">
 <path d="M14 32H337Q236 171 75 222L132 588H12Z" fill="#992423"/>
 <path d="M48 218Q141 192 251 35H150Q121 135 34 199ZM52 238L92 580H47Z" fill="#681821"/>
 <path d="M51 216Q179 181 300 34M43 204Q131 151 198 33M42 235L62 577M67 223L116 585" fill="none" stroke="#f19942" stroke-width="2"/>
 <path d="M24 227L78 202L84 230L24 244Z" fill="#bc7528"/>
 <g fill="#ffcd69" stroke="none">${at(66,221,1.34,snow)}${repeat(8,i=>at(100+i*25,211-i*13-i*i*1.6,.67,snow))}</g>
 <path d="M81 230L105 267L106 314L85 314L96 270Z" fill="#db8b34"/></g>`
}
function study(){
 return `<g opacity=".78"><circle cx="685" cy="276" r="135" fill="#e6cf98" stroke="#4b1b14" stroke-width="12"/>
 <circle cx="685" cy="276" r="126" fill="url(#screen)" stroke="#522518" stroke-width="3"/>
 <path d="M553 274H817M685 143V408" stroke="#592319" stroke-width="10"/></g>
 ${pair(drape())}
 ${at(114,404,1,`<path fill="#783520" stroke="#3d1718" stroke-width="3" d="M-33 0H179V16H-33Z M-17 16H160V170H141V59H3V170H-17Z"/>
 <path fill="none" stroke="#d08e49" stroke-width="2" d="M-23 7H168M-9 19V163M149 19V163"/>
 <rect x="2" y="22" width="140" height="27" fill="url(#key)"/>
 <g stroke="#51251b" stroke-width="2.8">${repeat(4,i=>`<rect x="${63+i%2*6}" y="${-10-i*10}" width="86" height="10" rx="2" fill="#ffdd93"/><path d="M${65+i%2*6} ${-9-i*10}h12v8H${65+i%2*6}Z" fill="#245051"/>`)}
 <path d="M-3 -109H24V-18H-3Z" fill="#bc2f1c"/>
 <path d="M-22 -26H47L26 -15V-8H35V-1H-12V-8H-5V-15Z" fill="#b9852d"/>
 <path d="M11 -109Q-7 -124 14 -150Q10 -136 20 -127Q24 -117 11 -109Z" fill="#ffea72"/></g>`)}
 ${at(723,411,1,`<path fill="#712117" stroke="#3c1616" stroke-width="4" d="M-82 0H82V13H66Q21 91 70 164H46Q-4 81 49 13H-49Q4 81 -46 164H-70Q-21 91 -66 13H-82Z"/>
 <path fill="none" stroke="#682019" stroke-width="6" d="M-43 85H43M0 -91L-51 -220M2 -95L50 -192M-7 -116L-18 -245"/>
 ${blossom(-51,-215,1.8,5)}${blossom(50,-191,1.78,22)}${blossom(-18,-245,2,20)}
 <path fill="#1e5750" stroke="#402218" stroke-width="4" d="M-32 -137H32Q15 -110 27 -98Q83 -44 28 -8L33 -1H-33L-28 -8Q-83 -44 -27 -98Q-15 -110 -32 -137Z"/>
 <g fill="#ffce77">${at(0,-56,3,snow)}${at(0,-56,2.4,wheel)}</g><path d="M-22 -106H22M-28 -12H28" stroke="#efab45" stroke-width="5"/>`)}`
}
function passScene(){
 const tower=`<path fill="#75402f" stroke="#482125" stroke-width="3" d="M-92 0H92L119 221H-118Z"/>
 <path d="M-45 222V122A45 45 0 0 1 45 122V222Z" fill="#482125" stroke="#b57943" stroke-width="6"/>
 <path fill="#472029" d="M-111 11V-17H110V11Z${repeat(7,i=>'M'+(-111+i*33)+' -15v-20h21v20Z')}"/>
 <path fill="#9d3728" stroke="#49211b" stroke-width="4" d="M-79 -37V-139H79V-37Z"/>
 <path d="M-63 -105H64V-51H-63Z" fill="url(#screen)"/>
 ${at(0,-146,1.04,roof())}${at(0,-192,.69,roof())}
 <path stroke="#c58e50" fill="none" stroke-width="2" d="M-81 42H82M-91 58H90M-30 42V58M36 42V58M-90 135H-59M90 135H59"/>`
 const banner=`<path stroke="#4c231b" stroke-width="5" d="M0 40V-146"/>
 <path fill="#ac231d" stroke="#542015" stroke-width="3" d="M0 -134Q47 -157 109 -126L66 -106L98 -88Q45 -101 0 -78Z"/>
 <g fill="#f7be57">${at(32,-114,2,snow)}</g><circle cy="-147" r="5" fill="#59211a"/>`
 return `<circle cx="642" cy="175" r="91" fill="#c13622" opacity=".78"/>
 ${geese(549,115,.76)}
 ${ridge(460,178,'#ae4532',.48)}${ridge(520,146,'#874336',.72)}
 <path fill="#773326" d="M0 396L268 500L388 530L623 489L900 355V580H0Z" opacity=".57"/>
 ${at(135,358,1,tower)}${at(783,421,.71,tower)}
 ${reflect(at(78,268,.87,banner)+at(188,334,.66,banner))}
 ${at(63,237,.70,banner)}
 <path fill="#6e3527" d="M0 531L146 552L211 541L281 570L623 564L724 537L809 561L900 519V590H0Z"/>
 ${pair(at(83,576,.7,herbs()))}`
}
