function build(){
 seed=444;$('scene').innerHTML=paper()
 const part=(id,svg)=>'<g id="'+id+'">'+svg+'</g>'
 const pin=(x,y,k=1)=>use('hub',x,y,k)
 const cut=(id,shape)=>`<mask id="${id}" maskUnits="userSpaceOnUse" x="-260" y="-260" width="660" height="660"><rect x="-260" y="-260" width="660" height="660" fill="#fff"/><g stroke="none" fill="black">${shape}</g></mask>`
 const fan=rot(6,'M0 -3C-6 -6 -6 -14 0 -18C6 -14 6 -6 0 -3Z')
 const bead=repeat(17,i=>at(18+32*Math.cos((i-8)*.145),-48+48*Math.sin((i-8)*.145),.5,leaf,(i-8)*7))
 const pearl=at(0,0,1.2,snow+wheel)
 const dahlia=rot(12,'M0 -15Q-6 -22 0 -29Q6 -22 0 -15Z')
 const imprint=(x,y,k)=>at(x,y,k,'<g fill="#ffdda0" stroke="none">'+snow+'</g>')
 const boot=`<path fill="#351919" d="M-6 -5H6L8 8Q15 16 -1 19L-34 18Q-49 13 -40 1Q-39 12 -25 7L-7 1Z"/><path stroke="#eea137" d="M-34 14H3M-22 10L-9 6"/>${pin(0,0,.76)}`
 const hand=`<path fill="#70401c" d="M3 -8Q-9 -9 -13 -14Q-20 -14 -15 -8L-11 -5L-22 -4Q-30 -2 -22 2Q-29 5 -20 7Q-24 13 -15 11L3 8Z"/><path d="M-21 2L-13 1M-19 7L-11 5" stroke-width="1.2"/>${pin(0,0,.72)}`
 $('puppet').innerHTML=`<defs>
 <linearGradient id="amber" x2=".7" y2="1"><stop stop-color="#ffe53f"/><stop offset=".53" stop-color="#ffb80d"/><stop offset="1" stop-color="#db6812"/></linearGradient>
 <linearGradient id="red" x2=".9" y2=".42"><stop stop-color="#80120b"/><stop offset=".62" stop-color="#ef3914"/><stop offset="1" stop-color="#8e1610"/></linearGradient>
 <linearGradient id="green" x2=".2" y2=".9"><stop stop-color="#146967"/><stop offset="1" stop-color="#103c35"/></linearGradient>
 <g id="hub"><circle r="6" fill="#36100f" stroke-width=".8"/><g fill="#ffda77" stroke="none">${rot(9,'M-.5 -2L-1 -4.5Q0 -5.6 1 -4.5L.5 -2Z')}<circle r="1"/></g></g>
 ${cut('jacket',bead+at(24,-17,.53,snow)+at(14,-98,.8,snow)+at(-26,-16,.55,snow)+at(-36,-87,.65,snow)+at(-13,-5,.34,leaf)+at(4,-5,.45,leaf)+at(-17,-57,1.68,fan))}
 ${cut('apron',at(0,-6,.82,pearl+dahlia)+repeat(6,i=>at(-30+11*i,24-1.35*i,.38,leaf,-24)))}
 ${cut('sleeve',at(0,15,.94,snow)+at(0,-7,.66,leaf))}
 ${cut('wrist',at(-21,7,.87,snow)+at(-32,10,.29,leaf,69))}
 ${cut('tail',repeat(6,i=>at(i*10+11,6+Math.sin(i*.8)*4,.4,leaf,32)))}
 ${cut('cheek',at(7,-34,.7,snow)+repeat(5,i=>at(i*3-3,-54+i*2,.22,leaf,-50)))}
 </defs>
 ${part('ribbon',`<path mask="url(#tail)" fill="url(#red)" d="M-8 -5C21 -11 36 19 79 -4L66 7L85 9Q43 22 -8 10Z"/><path fill="#007269" d="M-4 4Q24 28 56 21Q30 36 13 21L-4 17Z"/>`)}
 ${part('legL','<path id="leftShape" fill="#883110"/>')}${part('legR','<path id="rightShape" fill="url(#amber)"/>')}
 ${part('footL',boot)}${part('footR',at(0,0,1.05,boot,-8))}
 ${part('kneeL',pin(0,0,.84))}${part('kneeR',pin(0,0,1))}
 ${part('far',`<path fill="url(#red)" d="M10 -5Q-17 -7 -36 37L-21 47Q0 17 15 15Z"/>${imprint(-16,17,.71)}${pin(-15,18,.87)}<path fill="#e59924" d="M-34 27L-15 38L-22 48L-40 39Z"/>`)}
 ${part('torso',`<path mask="url(#jacket)" fill="url(#amber)" d="M-24 -143Q-26 -118 -44 -94C-65 -61 -64 0 -16 11Q35 24 57 -16Q76 -58 27 -136Z"/>
 <path d="M36 -103Q72 -28 32 -5Q14 7 -14 5" stroke-width="1.35" fill="none"/>
 <path d="M25 -88Q60 -39 20 -14Q7 -7 -13 -12" stroke="#b12b12" stroke-width="2" fill="none"/>
 <path d="M-33 -109L30 -123L37 -111L-39 -96Z" fill="url(#red)"/>
 <path stroke="#fbc955" d="M-30 -104L30 -117" stroke-dasharray="3 3"/>`)}
 ${part('belly',`<path fill="#ffe082" mask="url(#apron)" d="M-33 29Q-51 1 -30 -38Q-22 -54 -10 -55Q19 -47 42 -9Q52 24 -33 29Z"/>
 <path fill="none" stroke="#901e0e" stroke-width="1.1" d="M-33 21Q-43 -16 -18 -44Q10 -40 35 -7Q43 17 -33 21Z"/>
 <circle cy="-6" r="14" fill="#b42c14"/>${imprint(0,-6,1.2)}<circle cy="-6" r="3.7" fill="#106962"/>`)}
 ${part('head',`<path mask="url(#cheek)" fill="url(#amber)" d="M-25 4Q-16 -17 -33 -25L-36 -30Q-30 -64 -3 -62C22 -62 21 -32 37 -3L-8 9Z"/>
 <path fill="#421811" d="M-35 -29L-20 -29Q-27 -26 -35 -29Z" stroke-width=".9"/><path stroke-width="1.2" d="M-31 -37L-30 -41M-9 -24Q0 -13 17 -21" fill="none"/>
 <path d="M13 -40Q29 -20 6 -13Q20 -12 24 -22" fill="#bf2b0f" stroke-width="1.1"/>
 <path d="M-25 -1Q-6 5 34 -12L38 -3Q1 13 -30 8Z" fill="#115550"/>`)}
 ${part('eyes','<ellipse rx="9.6" ry="10" fill="#ffe688"/><ellipse rx="7.6" ry="8" fill="#2c9968" stroke-width="1"/><ellipse cx="-1.2" rx="4.6" ry="6.1" fill="#140e0c" stroke="none"/><circle cx="-3" cy="-6" r="1.6" fill="#fffdeb" stroke="none"/>')}
 ${part('lid','<path d="M-9 0Q0 5 9 -1" fill="none" stroke-width="2.3"/>')}
 ${part('knot',pin(0,0,.88))}
 ${part('farHand',at(0,0,.74,hand,-64))}
 ${part('upper',`<path mask="url(#sleeve)" d="M-12 -5Q-1 -23 12 -5Q20 10 14 34Q2 43 -14 31Z" fill="url(#red)"/><path d="M-12 27L14 30" stroke="#eeb843"/>${pin(0,0,1.22)}`)}
 ${part('fore',`<path mask="url(#wrist)" fill="url(#green)" d="M-42 5Q-9 -14 5 -8Q22 11 -39 27Z"/><path fill="#e9470d" d="M-44 4L-35 1L-29 24L-39 28Z"/><path stroke="#f4cf54" stroke-width="1.4" d="M-39 8L-35 21"/>${pin(0,0)}`)}
 ${part('palm',hand)}`
}
$('rods').onchange=draw
$('land').onchange=draw
