const $=id=>document.getElementById(id)
const ink='#191823',yellow='#ffdc37',lime='#c0ff51',pink='#ff6297',blue='#59ddff'
function cover(id,art){
$(id).innerHTML=`<svg viewBox="0 0 500 304" aria-hidden="true"><defs><pattern id="d${id}" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.35" fill="${ink}" opacity=".27"/></pattern></defs>
<path fill="url(#d${id})" d="M0 0h190L0 140M500 304H310l190-140"/>
<g stroke="${ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="white">
${art}
${[[55,52,1],[453,242,1.2],[88,265,.7],[407,39,.7]].map(([x,y,s],i)=>`<path transform="translate(${x} ${y}) scale(${s})" fill="${i%2?'white':yellow}" d="M0-19Q2-2 16 0Q2 2 0 19Q-2 2-16 0Q-2-2 0-19Z"/>`).join('')}</g></svg>`
}
function ball(x,y,r,color,face='',turn=0){
return `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${r/70})">
<circle cx="1" cy="6" r="70" fill="${ink}"/><circle r="70" fill="${color}"/>${face}
<path d="M-64 21Q-5 78 65-20A68 68 0 0 1-64 21" stroke="none" fill="#250035" opacity=".19"/>
<path d="M-49-26Q-43-40-28-46" stroke="white" stroke-width="10"/><circle cx="-14" cy="-52" r="4" stroke="none"/></g>`
}
const eyes=`<path d="M-12-8L23 4Q15 33-12-8M55-10L34 3Q44 32 55-10" stroke-width="5"/>`
cover('fight',`<path d="M147 124L94-5M146 130L-8 253M356 167L508 59M359 169L394 312M138 119L-5 93M354 169L509 191" stroke-width="5"/>
<path d="M249 36L266 104L326 43L304 121L401 95L319 164L352 214L282 200L273 272L244 212L188 272L204 196L98 224L181 158L139 87L222 108Z" fill="${yellow}"/>
<path stroke-width="7" d="M64 170l22-7m-54 26 43-13M414 141l40-11m-32 25 54-15M173 48l19 23m10-36 7 23M298 251l10 19m3-32 26 24"/>
${ball(153,131,76,'white','<circle r="46" fill="#ff394e" stroke="none"/>'+eyes,-12)}
<g transform="translate(500 0) scale(-1 1)">${ball(145,175,77,'#28c781','<path d="M-67 0L0-45L67 0L0 45Z" fill="#ffda30" stroke="none"/><circle r="31" fill="#4351cb" stroke="none"/>'+eyes,12)}</g>
<g transform="translate(247 160) rotate(-11) skewX(-10)" font-family="Arial" font-weight="1000" font-size="61" text-anchor="middle" stroke-width="10" paint-order="stroke"><text y="24" fill="${ink}">VS</text><text y="18">VS</text></g>`)
cover('spin',`<circle cx="250" cy="157" r="131" fill="${ink}"/><circle cx="250" cy="151" r="131"/><circle cx="250" cy="151" r="117" fill="#6852ce"/>
<path d="M93 163Q83 89 154 37M77 117Q85 79 109 55M402 138Q416 207 347 270M425 164Q421 203 399 228"/>
<path d="M172 94Q194 58 248 56L240 45L269 58L242 75L248 65Q203 65 172 94" stroke-width="2"/>
${ball(191,174,44,yellow)}${ball(257,224,39,pink)}${ball(324,191,27,blue)}${ball(312,133,24,lime)}
<g transform="translate(250 151) rotate(-43)"><rect y="-12" width="115" height="28" rx="7" fill="${ink}"/><rect y="-16" width="115" height="27" rx="7" fill="${yellow}"/><path d="M42-14l-14 23h14l14-23h-14m32 0L60 9h14l14-23Z" fill="${ink}" stroke-width="1"/><circle r="24"/><circle r="10" fill="${ink}"/></g>
${ball(105,219,26,lime)}${ball(395,85,31,pink)}<path d="M345 61l13-29 4 20 18-6-12 17" fill="${yellow}"/>`)

