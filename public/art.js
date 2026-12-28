// Each object is drawn over the same 2:1 isometric base.
export function base([light,face,side]){
  return `<path d="m8 143 99-49q4-2 8 0l98 49v17q0 4-5 6l-92 46q-6 3-12 0l-91-46q-5-2-5-6z" fill="#292342" opacity=".11" stroke="none"/>
  <path d="M8 131h204v19q0 3-5 6l-91 45q-6 3-12 0l-91-45q-5-3-5-6Z" fill="${face}"/>
  <path d="M110 174v29l97-47q5-3 5-6v-19Z" fill="${side}"/>
  <path d="M13 126l91-45q6-3 12 0l91 45q10 5 0 10l-91 45q-6 3-12 0l-91-45q-10-5 0-10Z" fill="${light}"/>
  <path d="M30 134l79 40m12-1 57-28" stroke="#fff" stroke-width="2.6" fill="none" opacity=".72"/>`;
}
const folder=`<path d="M35 132 93 93l98 39-63 37Z" fill="#c6832e" opacity=".3" stroke="none"/>
<path d="M42 121 32 39q-1-8 6-5l29 14q4 2 6 8l3 9 56 27q6 3 6 10v62Z" fill="#ef9c29"/>
<path d="M42 121 29 41q-1-7 5-5l28 14q5 2 7 7l3 11 58 28q6 3 7 9l-9 61Z" fill="#ffbe41"/>
<g class="sheet">
  <path d="m51 109 11-73 87 42-9 72Z" fill="#d3ddfa"/>
  <path d="M59 116 76 21q1-6 7-3l69 34 12 24-15 84Z" fill="#fffdf8"/>
  <path d="M152 52 149 69l15 7Z" fill="#ded9ed"/>
  <g transform="matrix(1 .49 -.18 1 87 34)">
    <rect width="56" height="45" rx="3" fill="#c6e5ff" stroke-width="1.4"/>
    <path d="m11 30 2-21 10 8q6-2 11 0l11-8-1 23q-4 9-17 8-15-1-16-10Z" fill="#ffb044" stroke-width="1.6"/>
    <path d="M26 17v5m5-5v4M18 27v2m18-2v2m-12 2q2 3 4 0 2 3 4 0" fill="none" stroke-width="1.9"/>
    <path d="M6 29 14 31m-8 4 8-1m27-3 8-2m-8 5 8 1" stroke-width="1.4"/>
  </g>
</g>
<path d="M46 120 64 66l87 43 21-5-19 50-23 14Z" fill="#db8828"/>
<path d="M47 125Q42 123 44 116l14-49q2-7 8-4l87 43q6 3 4 10l-18 48q-3 7-10 4Z" fill="#ffd265"/>
<path d="m54 111 11-40 83 41" stroke="#fff1b0" stroke-width="4" fill="none"/>
<path d="m51 121 81 40 8-19" stroke="#fdb337" stroke-width="5" fill="none"/>
<path d="m64 93 26 13-3 9-26-13Z" fill="#fff9df" stroke-width="1.6"/>
<path d="M180 54v19m-9-9h18M62 13v10m-5-5h10" stroke-width="2.5" />`;
function slab(y,top,front,right){
 return `<g transform="translate(0 ${y})">
  <path d="M30 80h160v21q0 4-4 6l-72 36q-4 2-8 0l-72-36q-4-2-4-6Z" fill="${front}"/>
  <path d="m110 116 80-36v21q0 4-4 6l-72 36-4 1Z" fill="${right}"/>
  <path d="M34 76 106 40q4-2 8 0l72 36q8 4 0 8l-72 36q-4 2-8 0L34 84q-8-4 0-8Z" fill="${top}"/>
  </g>`;
}
const tray=`<path d="m35 128 93 43 64-34-41-46Z" fill="#362447" opacity=".16" stroke="none"/>
${slab(18,'#afd9ff','#7ab8ff','#568add')}
<path d="M39 100 110 65l71 35-71 35Z" fill="#426ba2"/>
<g class="sheet">
<g transform="matrix(1 .5 -1 .5 111 53)">
<rect x="4" y="6" width="67" height="75" rx="2" fill="#b5d4f7"/>
<rect width="67" height="75" rx="2" fill="#fff"/>
<path d="M10 15h40M10 26h48M10 37h29M10 55h44" stroke="#7389ae" stroke-width="4"/>
<path d="M10 45h26" stroke="#7389ae" stroke-width="3"/>
</g></g>
<path d="M30 99 56 112l5 13 25 12 6-7 18 9v22l-76-37q-4-2-4-7Z" fill="#7ebbff"/>
<path d="M110 139 190 99v19q0 4-4 6l-76 37Z" fill="#5999ec"/>
<path d="M118 142l62-31" stroke="#87c4ff" stroke-width="3"/>
<g class="seal">
<path d="M108 17a30 34 0 1 1-1 0Z" fill="#3fa587"/>
<ellipse cx="102" cy="52" rx="30" ry="34" fill="#65dfb5"/>
<path d="M87 53 98 64l19-26" stroke-width="8" fill="none"/>
<path d="M87 53 98 64l19-26" stroke="#fff" stroke-width="4.2" fill="none"/>
</g>
<path d="M155 30v14m-7-7h14M56 50v12m-6-6h12" stroke-width="2.5"/>`;
const vault=[15,-11,-37].map(y=>slab(y,'#c7b6ff','#af93fa','#8663db')+`<g transform="matrix(1 .5 0 1 40 ${y+96})"><rect x="0" y="0" width="32" height="4" rx="2" fill="#6041ac" stroke-width="1.4"/><circle cx="54" cy="2" r="3.5" fill="#a0ffda" stroke-width="1.6"/></g>
<g transform="matrix(1 -.5 0 1 155 ${y+111})" stroke-width="2"><path d="M0 0v7m6-7v7m6-7v7m6-7v7"/></g>`).join('')+
`<path d="M48 42 110 11l62 31-62 31Z" fill="#dfd3ff" stroke="#f8f2ff"/>
<g transform="matrix(1 .5 -1 .5 108 18)" fill="none" stroke="#50358f" stroke-width="4">
<path d="M9 9v32m0-14c0-12 28 1 28-17"/><g fill="#fff"><circle cx="9" cy="8" r="6"/><circle cx="9" cy="40" r="6"/><circle cx="37" cy="8" r="6"/></g></g>
<path d="M38 17v14m-7-7h14M181 12v10m-5-5h10" stroke-width="2.4"/>`;

const places=[
 ['작업 폴더','Working tree',folder, ['#fff0be','#ffd87a','#e6ad41'],'지금 편집하고 저장한 파일이에요. 다시 수정해도 이미 담은 버전은 그대로 남아요.'],
 ['스테이징 영역','Index',tray, ['#deefff','#a9d5ff','#78a9ec'],'다음 일반 커밋에 포함할 내용이에요. git add를 실행한 순간의 파일이 담겨요.'],
 ['최신 커밋','HEAD',vault, ['#eae1ff','#c5b0ff','#a383ea'],'현재 HEAD가 가리키는 커밋에 저장된 파일이에요. 새 커밋을 만들면 이 위치가 바뀌어요.']
];
export function snapshot(v, step){
 const focus=step.command.startsWith('git diff') ? step.command.endsWith('HEAD')?[0,2]:step.command.endsWith('staged')?[1,2]:[0,1] : [];
 return `<div class="stations">${places.map(([name,en,art,c,info],i)=>`
 <button class="object ${focus.length&&!focus.includes(i)?'subdued':''}" data-info="${info}" aria-label="${name} ${v[i]}px 설명">
  <svg viewBox="0 0 220 218" aria-hidden="true" stroke="#302943" stroke-width="2.35" stroke-linejoin="round" stroke-linecap="round">
    ${base(c)}<g class="thing">${art}</g>
  </svg>
  <span class="objname">${name}</span><span class="eng">${en}</span>
  <span class="value" data-width="${v[i]}">${v[i]}<small>px</small></span>
 </button>
 ${i===2?'':`<div class="route"><code>${i?'git commit':'git add'}</code><div></div></div>`}`).join('')}</div>`;
}

const graphs = {
 // main, photo, HEAD, additional commits [id, column, row, parents, detail]
 main:['B',null,'main',[]], fork:['B','B','photo',[]],
 feature:['B','C','photo',['C']], back:['B','C','main',['C']],
 split:['D','C','main',['C','D']], conflict:['D','C','main',['C','D']],
 merged:['M','C','main',['C','D','M']],
 diverged:['D','C','photo',['C','D']], replay:['D','C','photo',['C','D','new']],
 rebased:['D','new','photo',['D','new']],
 mistake:['E',null,'main',['E']], reverted:['R',null,'main',['E','R']]
};
const commits={
 A:[0,0,[],'시작'],B:[1,0,['A'],'기본 설정'],
 C:[2,1,['B'],'사진 수정'],D:[2,0,['B'],'main 수정'],M:[3,0,['D','C'],'병합'],
 new:[3,0,['D'],'사진 수정'],E:[2,0,['B'],'잘못된 너비'],R:[3,0,['E'],'복구']
};
export function branch(key) {return graphs[key]?.[2] || 'main'}
export function graph(key) {
 const [main,photo,head,more]=graphs[key];
 const nodes=['A','B',...more];
 const cols=Math.max(...nodes.map(k=>commits[k][0]));
 const offset=350-85*cols, y0=nodes.includes('C')?100:184;
 const at=k=>[offset+170*commits[k][0],y0+165*commits[k][1]];
 const tag=(k,label,delta=0)=>{
  const [x,y]=at(k),current=head===label,w=current?146:78;
  return `<g transform="translate(${x+delta},${y-71})">
    <rect x="${-w/2}" y="-17" width="${w}" height="34" rx="9" fill="${current?'#6548cc':'#e7e2fb'}"/>
    <text y="6" fill="${current?'#fff':'#453883'}" font-size="17" font-weight="700">${current?'HEAD → ':''}${label}</text>
    <path d="M0 17L${-delta} 36" fill="none" stroke="#9384cb" stroke-width="2"/></g>`;
 };
 const edges=nodes.map(k=>commits[k][2].map(p=>{
    const [x,y]=at(k), [a,b]=at(p);
    return `<path d="M${a} ${b} C${a+100} ${b} ${x-100} ${y} ${x} ${y}" stroke="${k==='C'||p==='C'?'#ec9959':'#9c8ce5'}" stroke-width="5" fill="none"/>`;
 }).join('')).join('');
 const label=k=>k==='new'?'C′':k==='E'?'C':k;
 const desc=nodes.map(k=>label(k)+' '+commits[k][3]).join(', ')+'. HEAD → '+head+' → '+label(head==='main'?main:photo);
 return `<svg class="graph" viewBox="0 0 700 360" role="img" aria-label="${desc}" text-anchor="middle">${edges}
 ${nodes.map(k=>{
   const [x,y]=at(k);
   return `<g transform="translate(${x} ${y})" opacity="${key==='replay'&&k==='new'?.45:1}">
    <circle cy="5" r="32" fill="#382e50"/><circle r="32" stroke="#382e50" stroke-width="2.4" fill="${k==='C'?'#ffc382':k==='R'?'#85e7bf':'#c8baff'}"/>
    <text y="9" fill="#302943" font-size="27" font-weight="800">${label(k)}</text>
    <text y="62" font-size="17" font-weight="600" fill="currentColor">${commits[k][3]}</text></g>`;
 }).join('')}
 ${tag(main,'main',photo===main?(head==='photo'?-76:-46):0)}
 ${photo?tag(photo,'photo',photo===main?(head==='photo'?46:76):0):''}
 ${key==='conflict'?'<g transform="translate(148 235)"><rect width="212" height="54" rx="11" fill="#ffe4d4" stroke="#db886d"/><text x="106" y="34" font-size="21" font-weight="700" fill="#922f24">320 ↔ 640 충돌</text></g>':''}
 ${key==='replay'?'<path d="M475 264Q607 260 606 150" fill="none" stroke="#e59156" stroke-dasharray="7 5" stroke-width="4"/><path d="m596 160 10-15 11 15" stroke="#e59156" stroke-width="4" fill="none"/>':''}
 </svg>`;
}
