import {base} from './art.js';

// All pictograms share the same projection and footprint as the Git boards.
const steel='#747495';
const screen=(icon,color)=>`<path d="M39 110V25L57 15 185 78v83l-17 9Z" fill="#7883b2"/>
 <path d="M39 25 168 89l17-11L57 15Z" fill="#cbd4fa"/>
 <g transform="matrix(1 .5 0 1 39 25)">
 <rect width="129" height="85" rx="5" fill="#36344f"/>
 <rect x="7" y="7" width="115" height="70" rx="2" fill="${color}"/>
 ${icon}</g><path d="M39 110 18 123l128 65 22-18Z" fill="#e0e6fa"/>
 <path d="m18 123 128 65 22-18v7l-22 17L18 130Z" fill="#9099ca"/>
 <path d="m45 119 99 50m-106-46 102 51" stroke="${steel}" stroke-width="3"/>`;
const slab=(y,h,c,f,s,w=78)=>`<g transform="translate(110 ${y})">
 <path d="M-${w} 0H${w}v${h}L0 ${w/2+h}l-${w} -${w/2}Z" fill="${f}"/>
 <path d="M0 ${w/2}l${w} -${w/2}v${h}L0 ${w/2+h}Z" fill="${s}"/>
 <path d="M-${w} 0 0 -${w/2} ${w} 0 0 ${w/2}Z" fill="${c}"/></g>`;
const page=(x,y,c)=>`<g transform="matrix(1 .5 -.16 1 ${x} ${y})">
<path d="M0 0H80L103 23V112H0Z" fill="${c}"/><path d="M80 0V23H103Z" fill="#e0dbfe"/>
<path d="M16 26H60M16 40H86M16 54H64M16 68H81M16 82H60" stroke="#7d7ba4" stroke-width="5"/></g>`;
const disk=(y,c)=>`<g transform="translate(0 ${y})"><path d="M49 0v24a61 26 0 0 0 122 0V0Z" fill="${c}"/><ellipse cx="110" rx="61" ry="26" fill="#e2dfff"/><circle cx="139" cy="35" r="4" fill="#8dffd4"/><path d="M65 22v10m6-8v10" stroke="#4d4877"/></g>`;
const im={
 terminal:screen('<path d="m25 24 18 12-18 12m28 0h34" fill="none" stroke="#8dead2" stroke-width="6"/><path d="M22 59h76" stroke="#807aaa" stroke-width="4"/>','#282841'),
 test:screen('<circle cx="64" cy="42" r="24" fill="#8ae7c2"/><path d="M52 43l8 8 17-19" stroke-width="5" fill="none"/>','#eefbf9'),
 paper:page(81,5,'#d8c5ff')+page(62,14,'#fff8ea'),
 folder:`<path d="m32 42 34 16 8 17 77 38-22 58-88-45Z" fill="#ec9f39"/>${page(81,4,'#fff8ea')}<path d="m40 126 34-58 107 54-50 50Z" fill="#ffd268"/><path d="m73 90 27 13" stroke="white" stroke-width="6"/>`,
 server:[92,61,30].map(y=>slab(y,28,'#d7ceff','#bfaafe','#927ade',70)+`<path d="M54 ${y+23}l24 12" stroke-width="5"/><circle cx="123" cy="${y+41}" r="4" fill="#97f3cb"/>`).join(''),
 box:slab(61,77,'#ffdc93','#ffc163','#e99745',71)+`<path d="m67 47 71 36v24l17-9V74L84 38Z" fill="#ffefbf"/><path d="m53 92 35 18v22l-35-17Z" fill="#fff9e5"/><path d="m60 103 19 10" stroke-width="3"/>`,
 phone:`<path d="M67 8 83 2l85 42v116l-16 9-85-42Z" fill="#625a96"/>
 <g transform="matrix(1 .5 0 1 67 8)"><rect width="85" height="120" rx="9" fill="#33344e"/><rect x="6" y="6" width="73" height="108" rx="6" fill="#ddd4ff"/>
 <rect x="12" y="23" width="61" height="45" rx="5" fill="#ffdf92"/>
 <path d="m12 61 15-20 18 17 10-10 18 13v7H12Z" fill="#75cfb8"/>
 <circle cx="55" cy="36" r="5" fill="#fff"/>
 <path d="M33 12h19M16 82h51M16 91h33M34 107h17" stroke-width="4"/></g>`,
 db:disk(111,'#a99af9')+disk(79,'#a99af9')+disk(47,'#a99af9')+'<ellipse cx="110" cy="47" rx="42" ry="14" fill="#c6bcff"/>',
 chip:slab(94,23,'#81daba','#5ebb9d','#39947f')+Array.from({length:6},(_,i)=>`<path d="M${45+i*11} ${101+i*5.5}l-10 5v12m${152-22*i} -12 -10-5v16" fill="none" stroke-width="5"/>`).join('')+slab(69,22,'#5d6289','#42496e','#343953',50)+slab(62,7,'#bdeee7','#cde5fa','#94c6fa',33),
 cpu:slab(92,30,'#91b6f9','#619bf7','#487ad8')+[-1,1].flatMap(i=>[-1,1].map(j=>`<g transform="translate(${(i-j)*19} ${(i+j)*10})">${slab(63,22,'#c8e3ff','#89b7ff','#6793ee',30)}</g>`)).join(''),
 clock:`<ellipse cx="120" cy="83" rx="55" ry="69" fill="#f3a548"/><ellipse cx="105" cy="88" rx="56" ry="70" fill="#ffcd6a"/>
 <g transform="matrix(.74 .14 0 1 103 88)"><circle r="59" fill="#fffcef"/><path d="M0-51v7M0 44v7M-51 0h7M44 0h7M0-33V0l25 21" stroke-width="5" fill="none"/><circle r="5" fill="#9582ef"/></g>`,
 queue:[0,1,2].map(i=>`<g transform="translate(${i*32} ${-i*16})"><path d="M36 54 99 86v76L36 130Z" fill="${['#b8a2ff','#ffdc80','#73d5b9'][i]}"/><path d="m45 76 40 20m-40-6 22 11" stroke-width="4"/></g>`).reverse().join(''),
 branch:`<path d="M65 55v94m1-38c0-46 83-14 83-58" stroke="#575078" fill="none" stroke-width="13"/>
 <circle cx="65" cy="50" r="23" fill="#a698ff"/><circle cx="65" cy="145" r="23" fill="#80dec4"/><circle cx="150" cy="50" r="23" fill="#ffcd73"/>`,
 switch:slab(96,32,'#cfbaff','#a68eec','#8a6cdb',74)+`<path d="m63 95 77-38 19 10-77 38Z" fill="#56499b"/><path d="M70 97v-44l7-4 21 10v43l-7 5Z" fill="#fff3d2"/><circle cx="84" cy="48" r="22" fill="#ff956e"/>`,
 lock:`<path d="M75 92V48a34 34 0 1 1 68 0v44" stroke-width="18" fill="none"/><path d="M75 92V48a34 34 0 1 1 68 0v44" stroke="#c3cae7" stroke-width="11" fill="none"/>
 <path d="M52 61 96 42l73 37v63l-43 20-74-37Z" fill="#ffe498"/><path d="M52 61 126 98v64l-74-37Z" fill="#ffbc4a"/><path d="m126 98 43-19v63l-43 20Z" fill="#d88d32"/><circle cx="90" cy="107" r="8" fill="#352e51"/><path d="M90 109v15" stroke-width="8"/>`,
 user:`<path d="M53 127C54 46 165 46 168 127Q110 180 53 127Z" fill="#b9a4ff"/><circle cx="110" cy="59" r="40" fill="#ffdcab"/>
 <path d="M70 60Q62 3 119 18 148 9 154 59l-22-18Q104 59 70 60Z" fill="#51486c"/><path d="M95 64v4m29-4v4m-22 11q7 6 14 0" fill="none" stroke-width="4"/>`,
 cloud:`<path d="M67 132a32 32 0 0 1-2-64 47 47 0 0 1 92 6 30 30 0 1 1 0 58Z" fill="#97bbff"/><path d="M58 141a32 32 0 0 1-2-64 47 47 0 0 1 92 6 30 30 0 1 1 0 58Z" fill="#e0f1ff"/><path d="M81 92 103 70l22 22m-22-22v48" fill="none" stroke="#5771c6" stroke-width="7"/>`,
 car:`<path d="M23 86 51 55l48-23 50 16 16 28 33 22v29l-70 35-105-50Z" fill="#ffc364"/><path d="M23 86 123 136l75-38v29l-70 35-105-50Z" fill="#f5a045"/>
 <path d="m53 56 47-24 49 16-50 26Z" fill="#ffdb78"/><path d="m99 74 50-26 16 28-52 27Zm-46-18 39 20 11 25-61-29Z" fill="#b3ddff"/>
 <path d="M113 103l52-27 33 22-75 38-20-35Z" fill="#ffe090"/><path d="M134 142l14-7m27-13 14-7" stroke="#fff" stroke-width="6"/>
 <g transform="skewY(24)"><ellipse cx="49" cy="98" rx="13" ry="17" fill="#40435c"/><ellipse cx="100" cy="100" rx="13" ry="17" fill="#40435c"/><circle cx="49" cy="98" r="6" fill="#eceafa"/><circle cx="100" cy="100" r="6" fill="#eceafa"/></g>`,
 gear:`<g transform="translate(110 82) skewY(10) scale(.9 1)"><circle r="58" fill="#987cea"/>${Array.from({length:8},(_,i)=>`<path d="M-16 -54 -13 -74H13L16 -54" transform="rotate(${45*i})" fill="#987cea"/>`).join('')}<circle r="41" fill="#c4b9ff"/><circle r="22" fill="#f4f1ff"/></g>`
};
const colors=[['#fff0be','#ffd87a','#e6ad41'],['#deefff','#a9d5ff','#78a9ec'],['#eae1ff','#c5b0ff','#a383ea']];
export function trace(view,step,alternate=false,labels=null){
 const focus=step<2?step:2;
 const vals=labels || (alternate?view.alternate:view.values);
 return `<div class="stations trace">${view.nodes.map(([kind,name],i)=>{
  const wait=i>focus,hidden=wait||step===2&&i===2;
  const text=hidden?(wait?'대기':'예측하기'):vals[i];
  return `<button class="object ${wait?'pending':i===focus?'now':''}" data-inspect="${i}" aria-label="${name} 설명">
    <svg aria-hidden="true" viewBox="0 0 220 218" stroke="#302943" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5">
    ${base(colors[i])}<g class="thing">${im[kind]}</g></svg>
    <span class="objname">${name}</span><span class="signal">${text}</span>
  </button>${i<2?`<div class="route ${focus>i?'passed':''}"><div></div></div>`:''}`;
 }).join('')}</div>`;
}
