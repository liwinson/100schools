// A room at dusk. Repeated ceramics, latticework and timber share a single SVG.
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const use=(id,x,y,k=1)=>'<use href="#th-'+id+'" transform="translate('+x+' '+y+') scale('+k+')"/>'
const gradient=(id,from,to,hor=false)=>'<linearGradient id="th-'+id+'" x2="'+(hor?1:0)+'" y2="'+(hor?0:1)+'"><stop stop-color="'+from+'"/><stop offset="1" stop-color="'+to+'"/></linearGradient>'
const leaves=repeat(8,i=>'<path transform="rotate('+(i*45)+')" d="M0 0Q-25 -38 -6 -65Q7 -47 0 0" fill="'+['#304b43','#365e49','#5d8858','#395e53'][i%4]+'"/>')
function shelves(){
 let s=''
 const pots=['#9eb8a2','#ac603d','#403a30','#41635a','#c18a51','#e4b471','#735237','#293e3e']
 for(let row=0;row<4;row++){
  s+='<g transform="translate(0 '+(row*43)+')">'
  for(let section=0;section<5;section++){
   let base=section*114,seed=(row*53+section*107)%17,count=seed%4===0?3:4
   s+='<path fill="#37251f" d="M'+base+' 0h111v39H'+base+'z"/><path fill="url(#th-shelf)" d="M'+(base+2)+' 2h108v36H'+(base+2)+'z"/>'
   for(let p=0;p<count;p++){
    let index=(seed+p+row)%8
    let x=base+15+(91/(count-1))*p
    let h=.66+(index*13%8)/22,w=count===3?1.17:.90
    s+='<g transform="translate('+x+' 38) scale('+w+' '+h.toFixed(2)+')" fill="'+pots[index]+'">'+use((seed+row)%3===0?'tin':'jar',0,0)+'</g>'
   }
   s+='<path d="M'+base+' 40h113" stroke="#bc7247" stroke-width="2"/><path d="M'+base+' 0v43" stroke="#492c24" stroke-width="7"/><path d="M'+(base+3)+' 0v42" stroke="#a7643c" stroke-width="1"/>'
  }
  s+='</g>'
 }
 return s
}
export const hall=`<svg class="hall" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1040 410" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">
<defs>
${gradient('sky','#5d989e','#ffda92')}${gradient('floor','#40433a','#121f23')}${gradient('table','#e09e57','#9a5230')}${gradient('shelf','#211d20','#694536')}${gradient('wood','#77412b','#351f1b')}${gradient('cup','#96c3b0','#355751')}${gradient('glass','#fff5a2','#eda846')}${gradient('clay','#c46332','#532d22')}${gradient('silk','#4e8474','#1d4140')}${gradient('shadow','#ffc44900','#2b1722a0',true)}
<radialGradient id="th-light"><stop stop-color="#ffe384" stop-opacity=".85"/><stop offset=".37" stop-color="#ffb43b" stop-opacity=".23"/><stop offset="1" stop-color="#ffb43b" stop-opacity="0"/></radialGradient>
<radialGradient id="th-fade" r=".71"><stop offset=".42" stop-color="#081a1c" stop-opacity="0"/><stop offset="1" stop-color="#061212" stop-opacity=".64"/></radialGradient>
<pattern id="th-mat" patternUnits="userSpaceOnUse" width="7" height="4"><path d="M0 1h7M2 3h1M5 3h1" stroke="#ffe69d" stroke-opacity=".17"/></pattern>
<pattern id="th-lattice" width="80" height="80" patternUnits="userSpaceOnUse"><path d="M0 0h80v80H0zM10 10h60v60H10zM0 22h22V0M58 0v22h22M0 58h22v22M58 80V58h22" fill="none" stroke="#2b302a" stroke-width="4"/></pattern>
<g id="th-jar"><path d="M-7 0Q-13 -5 -11 -22Q-10 -25 -5 -26V-29H5V-26Q10 -25 11 -22Q13 -5 7 0Z"/><path d="M-7 0Q-11 -4 -11 -21H11Q11 0 7 0Z" fill="url(#th-shadow)"/><path d="M-8 -29h16M-7 -27h14" stroke="#c5975d" stroke-width="1.6"/><path d="M-8 -20q0 -3 5 -4" fill="none" stroke="#ffdf92" stroke-opacity=".7"/><path d="M-3 -20h7v12h-7z" fill="#edca89"/><path d="M0 -18v7" stroke="#774136" stroke-dasharray="1 1.5" stroke-width="2"/></g>
<g id="th-tin"><rect x="-10" y="-32" width="20" height="32" rx="2"/><rect x="-10" y="-32" width="20" height="32" rx="2" fill="url(#th-shadow)"/><path d="M-10 -29h20M-10 -3h20" stroke="#e5a952"/><rect width="8" height="14" x="-4" y="-25" fill="#f7cf8e"/><path d="M0 -23v10" stroke="#774136" stroke-dasharray="3 1.5" stroke-width="2"/></g>
<g id="th-pot"><path fill="url(#th-clay)" d="M-32 -11Q-34 -26 -17 -34L18 -34Q35 -27 32 -11Q29 -1 17 0H-20Q-30 -1 -32 -11Z"/><path d="M-20 -35Q0 -48 20 -35Z" fill="#9f4e2b"/><circle cy="-42" r="4.3" fill="#b05a31"/><path d="M-28 -23Q-41 -22 -48 -33L-55 -32Q-45 -10 -29 -8" fill="#a85731"/><path d="M26 -24Q52 -38 45 -17Q43 -8 27 -8" fill="none" stroke="#813b25" stroke-width="6"/><path d="M-18 -33H18M-26 -21q1 -5 7 -8M-50 -32Q-37 -21 -30 -24" fill="none" stroke="#ffc275" stroke-width="2"/><ellipse cx="-17" cy="-18" rx="2.6" ry="1.3" fill="#e98849"/></g>
<g id="th-tea"><ellipse cy="1" rx="22" ry="4" fill="#301f1d" opacity=".42"/><path d="M-16 -16Q-14 -1 -8 0H8Q14 -1 16 -16Z" fill="url(#th-cup)"/><ellipse cy="-16" rx="16" ry="4.5" fill="#e5e9b1"/><ellipse cy="-15.6" rx="13.6" ry="3.4" fill="#945427"/><path d="M-12 -15Q-5 -18 6 -16M-15 -11Q-1 -6 14 -11" fill="none" stroke="#efca80"/><path fill="#fff2a6" d="M-11 -13l4 1 -1 7z"/></g>
<g id="th-steam" fill="none" stroke="#fff8cd" stroke-linecap="round"><path class="wisp" opacity=".5" stroke-width="1.5" d="M0 0C-14 -16 18 -24 -3 -44Q-13 -55 -4 -63"/><path class="wisp two" opacity=".22" stroke-width="3" d="M7 0C20 -21 -19 -23 5 -52"/></g>
<g id="th-lamp"><path d="M0 -150V-36M0 40v36m-3 -23v23m6 -23v23" stroke="#b86436" stroke-width="2"/><circle class="glow" r="115" fill="url(#th-light)"/><rect x="-19" y="-43" width="38" height="87" rx="4" fill="#6d3522"/><path d="M-16 -38Q-50 0 -16 38H16Q50 0 16 -38Z" fill="url(#th-glass)" stroke="#d4782e" stroke-width="2"/><path d="M-15 -37Q-34 0 -15 37M15 -37Q34 0 15 37M-6 -37Q-12 0 -6 37M6 -37Q12 0 6 37" fill="none" stroke="#a74a21" opacity=".52"/><path d="M-27 -22h54m-57 11h60m-61 12h62m-61 11h60m-57 11h54" stroke="#fff5ad" opacity=".8"/><circle cy="50" r="5" fill="#dd8438"/></g>
<g id="th-pillow"><ellipse cy="3" rx="77" ry="16" fill="#121c1b" opacity=".85"/><path d="M-68 -14L-48 -32Q2 -39 50 -32L69 -12Q71 2 57 5Q-5 10 -57 4Q-72 0 -68 -14Z" fill="url(#th-silk)"/><path d="M-68 -14Q0 -4 68 -14L50 -32Q3 -39 -48 -32Z" fill="url(#th-mat)"/><path d="M-68 -12Q-17 -4 68 -12M-51 -30Q-10 -37 44 -32" stroke="#dfa85e" stroke-width="1.3" fill="none"/><path d="M-15 -23L0 -27L15 -23L0 -20Z" fill="none" stroke="#c49052"/></g>
<g id="th-frond">${leaves}</g>
<g id="th-bamboo"><path d="M0 208Q-30 112 8 0M-11 136q8 -29 39 -38m-35 -56q-22 -27 -42 -28" fill="none" stroke="#204944" stroke-width="4"/>${repeat(5,i=>'<g transform="translate('+(22-(i%2)*48)+' '+(33*i)+') scale(.69)">'+use('frond',0,0)+'</g>')}</g>
</defs>
<rect width="1040" height="410" fill="#15282a"/><rect width="1040" height="253" fill="url(#th-sky)"/><circle cx="200" cy="108" r="44" fill="#ffe4a0"/>
<path d="M0 85L55 95L104 66L183 131L275 77L361 96L450 28L846 113L969 52L1040 71V240H0Z" fill="#709290"/>
<path d="M0 159Q55 70 110 134T237 132T390 114L810 167Q940 179 1040 66V251H0Z" fill="#417678"/>
<path d="M0 154Q115 124 285 182L480 151L848 117L1040 177V249H0Z" fill="#285657"/><path d="M0 180Q41 154 130 179T327 179L904 193L1040 169V260H0Z" fill="#1c4244"/>
<path d="M71 138q20 6 32 -8q8 7 30 9q-28 1 -30 10H74ZM965 114l9 -7 7 4 13 -9" fill="#273e3a"/>
${use('bamboo',50,20,1.15)}${use('bamboo',80,38,.8)}${use('bamboo',994,50,1.2)}
<path d="M0 0H1080V28H0ZM0 199H1040V255H0Z" fill="#25322e"/><rect width="1040" height="41" fill="url(#th-lattice)"/><path d="M0 193H1040M0 43H1040" stroke="#57332a" stroke-width="10"/>
<path d="M0 190H1040M0 50H1040" stroke="#be8755" stroke-width="3"/>${repeat(17,i=>'<path d="M'+(i*65)+' 198v68" stroke="#775139" stroke-width="4"/>')}
<path d="M0 0h1040v19H0ZM0 0h29v267H0ZM94 0h12v235H94ZM936 0h14v252h-14Z" fill="#2e251f"/>
<rect x="214" width="612" height="256" fill="#33261f"/><g transform="translate(235 21)">${shelves()}</g>
<path d="M228 0v270M812 0v270" stroke="#74442d" stroke-width="17"/><path d="M237 12v230M820 12v230" stroke="#b6773a" stroke-width="2"/>
<path d="M0 256H1040V410H0Z" fill="url(#th-floor)"/>
${repeat(21,i=>'<path stroke="#a4754d" opacity=".34" d="M'+(i*52)+' 256L'+(i*110-580)+' 410"/>')}
<path d="M0 266H1040M0 285H1040M0 322H1040M0 375H1040" opacity=".29" stroke="#996e48"/>
<g transform="translate(503 197)"><g class="cat"><path fill="#ffd391" stroke="#5f341f" stroke-width="3" d="M-40 -4Q-48 -14 -39 -47L-42 -72L-17 -57Q1 -62 17 -57L42 -72L39 -47Q49 -13 31 -5Z"/><path fill="#f08d49" d="M-37 -65l14 11 -12 7M37 -65l-14 11 12 7M-14 -57l9 15 2 -17M2 -58l4 14 9 -13"/><ellipse cy="-25" ry="13" rx="20" fill="#fff3cf"/><path d="M-28 -36q7 8 14 0M28 -36q-7 8 -14 0M-7 -24q5 6 7 -2Q2 -18 7 -24M21 -26l26 -3M-21 -26l-26 -3M20 -22l21 4M-20 -22l-21 4" stroke="#432d20" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M-5 -31h10L0 -25Z" fill="#c47556"/></g></g><path fill="url(#th-wood)" d="M184 186H861V265H184Z"/>${repeat(9,i=>'<rect x="'+(188+i*74)+'" y="205" width="65" height="50" fill="#412620" stroke="#ac6537"/><rect x="'+(194+i*74)+'" y="210" width="53" height="39" fill="url(#th-wood)"/><circle cx="'+(219+i*74)+'" cy="220" r="2.5" fill="#dfa453"/>')}
<path d="M170 190L189 179H855L875 190V199H170Z" fill="#925537"/><path d="M170 192H875" stroke="#ebb86f" stroke-width="3"/>
${use('pot',300,186,.78)}${use('steam',256,157,.78)}${repeat(3,i=>use('tea',365+i*26,186,.66))}
${repeat(4,i=>'<g fill="'+['#8c9d7b','#c48c58','#667c76','#604834'][i]+'">'+use('tin',617+i*28,185,1.13)+'</g>')}
<path d="M711 183C699 140 745 150 728 183" fill="url(#th-cup)"/><path d="M718 156q-6 -40 21 -53m-20 41l-22 -20" fill="none" stroke="#392922" stroke-width="3"/>
${repeat(9,i=>'<circle cx="'+(705+Math.sin(i*3)*26+15)+'" cy="'+(121+Math.cos(i*5)*15)+'" r="5" fill="'+(i%3?'#efb180':'#f4d39c')+'"/>')}
<path d="M188 264H854L1050 410H-72Z" fill="#873c24" opacity=".24"/>
${repeat(4,i=>use('pillow',310+i*144,283,.86))}
${use('lamp',151,79,1.15)}${use('lamp',373,42,.8)}${use('lamp',674,42,.8)}${use('lamp',889,79,1.15)}
<path d="M212 328h44v44h-34ZM809 328h31l-4 44h-30Z" fill="#46281f"/>
<path d="M165 322L272 265H767L876 322V344H165Z" fill="url(#th-wood)"/><path d="M165 322L272 265H767L876 322Z" fill="url(#th-table)"/>
<path d="M165 322H876M272 266H767" stroke="#f7c275" stroke-width="3"/><path d="M165 338H876" stroke="#bd7540" stroke-width="3"/>
${repeat(13,i=>'<path stroke="#683524" opacity=".24" stroke-width=".8" d="M'+(282+Math.sin(i*27)*9)+' '+(267+i*4)+'q124 -3 240 0t234 0"/>')}
<path d="M430 265h173l38 57v22H399v-22z" fill="#315451"/><path d="M430 265h173l38 57H399z" fill="url(#th-mat)"/><path d="M434 265l-27 57v22m191 -79l34 57v22" fill="none" stroke="#e1b566" stroke-width="2"/>
<ellipse cx="520" cy="293" rx="84" ry="11" fill="#272522" opacity=".76"/>
${use('pot',521,292,1.2)}${use('tea',471,302)}${use('tea',576,301)}${use('steam',454,247,.88)}${use('steam',574,279,.6)}
${use('tea',313,290,.93)}${use('tea',715,290,.93)}
<path d="M244 304l53 -10 38 4 -52 13z" fill="#55372b"/><path d="M245 301l52 -10 37 5 -52 12z" fill="#f5d49a"/><path d="M280 306l31 -11m-38 9l31 -11m-40 11l31 -11" stroke="#a47846"/>
${repeat(4,i=>use('pillow',233+i*191,394,1.26))}
<path d="M0 265H129L103 304H0ZM1040 265H911L937 304H1040Z" fill="url(#th-table)"/><path d="M0 311H104M937 311H1040" stroke="#482821" stroke-width="16"/>
${use('tea',81,284,.9)}${use('tea',963,285,.9)}${use('pillow',36,373,1.05)}${use('pillow',999,373,1.05)}
<rect width="1040" height="410" fill="url(#th-fade)"/>
${use('frond',-5,347,1.4)}${use('frond',64,406,1.5)}${use('frond',1037,353,1.55)}
</svg>`

