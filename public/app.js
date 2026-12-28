import { courses, all, courseFor, link, resolveLesson, referenceFor } from './catalog.js';
import { trace } from './trace.js';
import { experiment } from './experiments.js';
import { snapshot, graph, branch } from './art.js';
import { icon } from './icons.js';
import { dictionary } from './dictionary.js';
import { transition, laboratory } from './lab.js';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const app = $('#app'), modal = $('#contents');
const pad = n => String(n).padStart(2,'0');
const fmt = s => s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let course=courses[0], lessons=course.lessons;
const exerciseLink=c=>c.id==='git'?'#/practice':'#/practice/'+c.id;
function validHash(hash){
 if(typeof hash!=='string')return false;
 const {lesson,index}=resolveLesson(hash);
 return hash===link(lesson,index);
}
const aliases={git:'깃 깃허브',gradle:'그레이들 그래들 빌드 DSL',jenkins:'젠킨스 파이프라인 CI/CD',oop:'객체 지향 OOP',patterns:'디자인패턴 design patterns',linux:'리눅스 쉘 bash',network:'network',database:'DB SQL',concurrency:'concurrency',android:'안드로이드',system:'안드로이드',aosp:'안드로이드 플랫폼',aaos:'안드로이드 오토모티브 차량',coroutines:'코틀린 coroutines'};
const keywords=l=>[l.group,aliases[l.group],courseFor(l.group).title,l.name,l.code,l.reading?.[0],l.id,
 ...l.steps.map(s=>s.title+' '+s.command)].join(' ').toLowerCase();
const key = 'basic-visualized.git.v1';
let db = {}, persistent=true;
try {
  const parsed = JSON.parse(localStorage.getItem(key));
  if (parsed && typeof parsed==='object' && !Array.isArray(parsed)) db=parsed;
} catch { persistent=false; }
function save(){
  try {localStorage.setItem(key,JSON.stringify(db));persistent=true;}
  catch {persistent=false;}
}
const passed = l => db[l.id]?.solved===true;
const done = () => lessons.filter(passed).length;
const state = l => db[l.id]?.review ? '복습 성공' : passed(l)?(db[l.id].first?'첫 예측 성공':'다시 풀어 성공'):db[l.id]?.tried?'다시 풀기':'';
let mode='room',lesson=lessons[0],index=0,step,playing=false,speed=1,timer,autoHash,toastTimer;
let answer=null,session=null,expanded=false;
let lab=null;
let comparison=null;
const sessions=new Map();
let lastScene=null;
function toast(text){
  clearTimeout(toastTimer);
  $('#notice').textContent=text;
  toastTimer=setTimeout(()=>$('#notice').textContent='',1900);
}
function theme(){
  document.documentElement.classList.toggle('dark',!!db.dark);
  $('#theme').innerHTML=icon(db.dark?'sun':'moon',21);
  $('#theme').title=db.dark?'밝은 테마':'어두운 테마';
  $('#theme').setAttribute('aria-label',$('#theme').title);
  $('meta[name=theme-color]').content=db.dark?'#181821':'#faf9f6';
}
theme();
$('#theme').onclick=()=>{ db.dark=!db.dark; save();theme(); };
$$('[data-icon]').forEach(a=>a.insertAdjacentHTML('afterbegin',icon(a.dataset.icon,a.classList.contains('icon')?23:18)));
const btn=(action,symbol,title,extra='')=>`<button type="button" class="icon ${extra}" data-action="${action}" title="${title}" aria-label="${title}">${icon(symbol)}</button>`;
function heading(name,summary,tag){
 return `<div class="heading"><div><div class="eyebrow">${icon(course.id==='git'?'git':'book',17)} ${mode==='reference'?'전체 과목':course.title} <span>/</span> ${tag}</div>
 <h1>${name}</h1><p>${escape(summary)}</p></div>
 <button data-action="menu" class="outline">${icon('list')}강의 목록 <span>${done()} / ${lessons.length}</span>${icon('down',16)}</button></div>`;
}
const subjectBar=$('#subjects');
$('#scroll').innerHTML=icon('next',18);
$('#scroll').onclick=()=>{
 const end=subjectBar.scrollLeft+subjectBar.clientWidth>=subjectBar.scrollWidth-3;
 subjectBar.scrollBy({left:end?-subjectBar.scrollWidth:subjectBar.clientWidth*.72,behavior:'smooth'});
};
$('#catalog').insertAdjacentHTML('afterbegin',icon('list',17));
$('#catalog').onclick=()=>courseMenu(true);
let barKey;
function updateBar(){
 const nextKey=mode+course.id;
 if(barKey===nextKey)return;
 barKey=nextKey;
 subjectBar.innerHTML=courses.map(c=>`<a ${c===course&&mode!=='reference'?'aria-current="true"':''} href="${mode==='practice'?exerciseLink(c):link(c.lessons[0])}">${c.title}</a>`).join('');
 const current=subjectBar.querySelector('[aria-current]');
 if(current && (current.offsetLeft<subjectBar.scrollLeft||current.offsetLeft+current.offsetWidth>subjectBar.clientWidth+subjectBar.scrollLeft))
   subjectBar.scrollLeft=current.offsetLeft-20;
}
const chapter=(l,i)=>`<a href="${link(l)}" class="chapter ${mode==='room'&&lesson===l?'active':''}">
    <span>${l.code||pad(i+1)}</span>${l.name}<small>${state(l)||l.steps.length+'단계'}</small>${icon(passed(l)?'check':'next',17)}</a>`;
function courseMenu(every=false){
 halt();
 modal.innerHTML=`<div class="row"><h2 id="course-title">전체 강의</h2>${btn('close','close','닫기')}</div>
 <p class="muted">${courses.length}개 과목　·　예측 문제 해결 ${all.filter(passed).length} / ${all.length}강</p>
 <input type="search" placeholder="강의 검색 · 예를 들어 DSL, A34, 잠금" aria-label="강의 검색">
 <div class="courseList">${courses.map(c=>`<details ${!every&&c===course?'open':''}><summary>${c.title}<small>${c.lessons.filter(passed).length} / ${c.lessons.length}</small></summary>
 ${c.lessons.map(chapter).join('')}<a class="toQuiz" href="${exerciseLink(c)}">${c.title} 연습 문제 →</a></details>`).join('')}</div>
 <p class="muted">${persistent?'이 브라우저에 학습 진도가 저장돼요.':'저장이 차단되어 지금 열린 탭에서만 진도가 유지돼요.'}</p>`;
 const items=$$('.courseList details');
 modal.querySelector('input').oninput=e=>{
   const q=e.target.value.trim().toLowerCase();
   items.forEach((item,i)=>{
     const c=courses[i];
     item.querySelectorAll('.chapter').forEach((a,n)=>{
       const l=c.lessons[n];
       a.hidden=!keywords(l).includes(q);
     });
     item.hidden=!item.querySelector('.chapter:not([hidden])');
     item.open=q?!item.hidden:!every&&c===course;
   });
   const empty=!items.some(d=>!d.hidden);
   modal.querySelector('.muted').textContent=empty?'일치하는 강의가 없어요.':courses.length+'개 과목　·　예측 문제 해결 '+all.filter(passed).length+' / '+all.length+'강';
 };
 modal.showModal();
 if(!every)(modal.querySelector('.active')||items[courses.indexOf(course)]).scrollIntoView({block:'nearest'});
}
modal.onclick=e=>{
 if(e.target.closest('a,button')||e.target===modal&&e.clientX<modal.getBoundingClientRect().left||e.target===modal&&e.clientX>modal.getBoundingClientRect().right)modal.close();
};
function choices(q,pick,locked=false){
 return `<div class="answers">${q.options.map((opt,i)=>{
   const marked=pick===i, correct=marked&&i===q.correct;
   return `<button data-pick="${i}" class="option ${marked?(correct?'right':'wrong'):''}" ${locked?'disabled':''}>
   <span>${marked?icon(correct?'check':'close',16):String.fromCharCode(65+i)}</span>${escape(opt)}</button>`;
 }).join('')}</div>`;
}
const tips={
 staging:['오른쪽 M은 작업 폴더에서 수정됐다는 뜻이에요. 세 그림을 눌러 각 공간의 역할을 확인해 보세요.','이제 M이 왼쪽으로 옮겨갔어요. 같은 파일이라도 add 시점에 따라 기록할 내용이 달라져요.','한 파일이 커밋 예정 목록과 아직 담지 않은 목록에 동시에 나올 수 있어요.'],
 diff:['바뀐 줄의 앞뒤가 궁금하다면 diff로 비교할 두 공간을 정해 보세요.'],
 branch:['커밋 그래프에서 왼쪽은 과거, 오른쪽은 이후에 만든 기록이에요.'],
 merge:['공통 출발점과 두 브랜치의 변경을 함께 비교하세요.'],
 rebase:['기록을 공유하기 전인 개인 브랜치에서 연습해 보세요.'],
 undo:['복구하기 전에 작업 폴더와 스테이징 영역을 따로 확인하세요.']
};
function card(){
 const q=step.question;
 const ok=q&&answer===q.correct;
 const tip=tips[lesson.id]?.[index]||'그림과 명령 결과를 함께 보세요. 아래에서 이전 단계로 돌아가 차이를 확인할 수 있어요.';
 const code=`<div class="console"><div><span>${lesson.variant?'예시 · '+course.title:'Terminal'}</span>${btn('copy','copy','예시 복사')}</div>
 <pre>${lesson.variant?escape(step.command):step.command.split('\n').map(c=>'<span class="prompt">$</span> '+escape(c)).join('\n')}${step.output?'<samp>'+escape(step.output)+'</samp>':''}</pre></div>`;
 return `<article class="card">
  <div class="row"><span class="badge">${q?icon('target',16)+' 결과 예측':index===lesson.steps.length-1?icon('check',16)+' 정리':icon('book',16)+' 개념 익히기'}</span>
  <span class="count">${index+1} / ${lesson.steps.length} 단계</span></div>
  <h2>${escape(step.title)}</h2><p>${fmt(escape(step.body))}</p>${q?'':code}
  ${q&&lesson.variant?'<details class="recap"><summary>앞 단계의 예시 다시 보기</summary><pre>'+escape(lesson.steps[0].command+'\n\n'+step.command)+'</pre></details>':''}
  ${q?`<div class="quiz"><h3>${escape(q.prompt)}</h3>${choices(q,answer,ok)}
  <div class="feedback ${ok?'yes':''}" role="status">${answer===null?'':ok?'정답이에요! '+escape(q.why):'다시 생각해 보세요. '+hint()}</div></div>`:
  lesson.variant?`<div class="tip">${icon('bulb',19)}<div><strong>${index===3?'조건을 바꿔 보세요':'생각해 볼 질문'}</strong><p>${escape(index===3?lesson.variant.whatIf:lesson.reading?.[1]||lesson.variant.whatIf)}</p></div></div>`:
  `<div class="tip">${icon('bulb',19)}<div><strong>기억해 두세요</strong><p>${tip}</p></div></div>`}
 </article>`;
}
function hint(){
 if(lesson.variant)return '앞 단계의 '+escape(step.view.nodes[1][1])+' 조건을 다시 확인해 보세요.';
 return ['작업 폴더를 마지막으로 저장한 시점과 add한 시점은 달라요.','옵션 없이 쓰는 diff와 비교하는 곳이 달라요.','HEAD가 가리키는 브랜치를 찾아보세요.','수정이 끝났다는 표시를 인덱스에 남겨야 해요.','커밋에는 부모 정보도 들어가요.','기록을 유지하면서 변경만 반대로 적용해 보세요.'][lessons.indexOf(lesson)];
}
function trial(){
 return experiment(lesson).run(...comparison);
}
function trialScene(){
 const {values,timeline}=trial(),picture=trace(step.view,3,true,values);
 if(!timeline)return picture;
 const end=Math.max(...timeline.map(([,start,duration])=>start+duration));
 const unit=lesson.id==='android-frame'?'ms':'초';
 return picture+`<div class="timeline">${timeline.map(([name,start,duration])=>
  `<div><strong>${name}</strong><span><i style="margin-left:${100*start/end}%;width:${100*duration/end}%"></i></span><b>${start}–${Number((start+duration).toFixed(1))}${unit}</b></div>`).join('')}</div>`;
}
function compareCard(){
 const sim=experiment(lesson), result=trial();
 return `<article class="card compare">
   <div class="row"><span class="badge">${icon('target',16)} 직접 실험</span><button class="exitlab" data-action="lab">강의로 돌아가기</button></div>
   <h2>${sim.title}</h2>
   ${sim.fields.map(([label,...options],i)=>`<div class="field" role="group" aria-label="${label}"><strong>${label}</strong><div>${options.map((option,j)=>`<button data-field="${i}" data-choice="${j}" aria-pressed="${comparison[i]===j}">${option}</button>`).join('')}</div></div>`).join('')}
   ${sim.generic?'<p>'+escape(comparison[0]?lesson.variant.whatIf:lesson.intro)+'</p>':''}
   <div class="trial" role="status"><pre>${escape(result.code)}</pre><p>${escape(result.text)}</p></div>
 </article>`;
}
function stage(){
 const v=lab||step.view,file=Array.isArray(v),testing=lab||comparison;
 const legend=lesson.variant?icon('book',16)+' '+(lesson.code||course.title)+' <i></i> '+(comparison?'실험 결과':'단계별 흐름'):
   icon('branch',16)+' '+branch(v)+' <i></i> '+(file?'Preview.java':'커밋 그래프');
 const scene=lesson.variant?(comparison?trialScene():trace(v,index)):
   file?snapshot(v,lab?{command:''}:step):graph(v);
 return `<section class="board ${expanded?'expanded':''}" aria-label="${course.title} 시각화">
  <div class="row boardtop"><div class="legend">${legend}</div>
  <div>${(file||lesson.variant)&&!expanded?'<button class="labbtn" data-action="lab">'+(testing?'강의로':'직접 실험')+'</button>':''}${testing?'':btn('link','link','장면 링크 복사')}${btn('expand',expanded?'close':'expand',expanded?'확대 닫기':'그림 확대')}</div></div>
  <div class="scene">${scene}</div>
  <div class="row controls">
    <div>${btn('reset','replay',testing?'실험 초기화':'첫 단계로')}${testing?'<small>실험 초기화</small>':btn('play',playing?'pause':'play',playing?'일시 정지':'자동 재생','play')+
    '<button class="rate" data-action="speed" title="재생 속도">'+speed+'×</button>'}</div>
    <span class="guide">${file||lesson.variant?icon('info',16)+'그림을 눌러 자세히 보기':'A, B, C는 커밋 이름이에요'}</span>
  </div>
 </section>`;
}
function nav(){
 const last=index===lesson.steps.length-1,next=lessons[lessons.indexOf(lesson)+1];
 return `<div class="stepbar">
   <button class="outline" data-action="prev" ${index===0&&!lessons.indexOf(lesson)?'disabled':''}>${icon('prev',16)} 이전</button>
   <div class="steps">${lesson.steps.map((s,i)=>`<a href="${link(lesson,i)}" aria-label="${i+1}단계 ${s.label}" ${index===i?'aria-current="step"':''} class="${i<index?'past':''}"><span>${i+1}</span><b>${s.label}</b></a>`).join('')}</div>
   <button class="primary" data-action="next" ${step.question&&answer!==step.question.correct?'disabled':''}>${last?next?'다음 강의':'연습 문제':'다음'} ${icon('next',17)}</button>
 </div>`;
}
function renderRoom(){
 app.innerHTML=heading(lesson.name,lesson.intro,(lesson.code?lesson.code+' · ':'')+'LESSON '+pad(lessons.indexOf(lesson)+1))+
  '<div class="workspace">'+stage()+card()+'</div>'+nav()+
  `<div class="foot"><span>${persistent?'학습용 시뮬레이션 · 결과는 핵심만 표시합니다.':'브라우저 저장이 차단되어 진도는 이 탭에서만 유지됩니다.'}　<a href="${referenceFor(lesson)}" target="_blank" rel="noopener">참고 문서 ↗</a></span><span><kbd>←</kbd><kbd>→</kbd> 단계 이동　<kbd>Space</kbd> 재생</span></div>`;
 if(lastScene?.id===lesson.id && index===lastScene.n+1 && Array.isArray(step.view)&&Array.isArray(lastScene.view)){
   animateChange(lastScene.view,step.view);
 }
 lastScene={id:lesson.id,n:index,view:step.view};
}
function animateChange(before,after){
 let delay=0;
 $$('.object').forEach((el,i)=>{
   if(before[i]===after[i])return;
   if(i>0&&after[i]===after[i-1]){
     const lane=$$('.route')[i-1];
     lane.style.setProperty('--wait',delay+'ms');
     lane.classList.add('transfer');
     delay+=450;
   }
   el.style.setProperty('--wait',delay+'ms');
   el.classList.add('changed');
 });
}
function go(n,auto=false){
 const i=lessons.indexOf(lesson);
 const target=n<0?(i?link(lessons[i-1],lessons[i-1].steps.length-1):''):
   n>=lesson.steps.length?(lessons[i+1]?link(lessons[i+1]):exerciseLink(course)):link(lesson,n);
 if(target&&location.hash!==target){
   if(auto)autoHash=target;
   location.hash=target;
 }
}
function player(){
 const b=$('[data-action="play"]');
 if(!b)return;
 b.innerHTML=icon(playing?'pause':'play');
 b.title=playing?'일시 정지':'자동 재생'; b.setAttribute('aria-label',b.title);
}
function halt(){
 playing=false;clearTimeout(timer);player();
}
function schedule(){
 clearTimeout(timer);
 if(!playing)return;
 if(step.question||index===lesson.steps.length-1){halt();return;}
 timer=setTimeout(()=>go(index+1,true),5400/speed);
}
function togglePlay(){
 if(lab||comparison)return;
 if(playing){halt();return;}
 if(step.question || index===lesson.steps.length-1){
   if(!expanded&&step.question&&answer!==step.question.correct){toast('예측 문제에서 잠시 멈췄어요. 답을 골라 주세요.');return;}
   playing=true;go(0,true);return;
 }
 playing=true;player();schedule();
}
function toggleZoom(){
 expanded=!expanded;
 $('.board').classList.toggle('expanded',expanded);
 const b=$('[data-action="expand"]');b.innerHTML=icon(expanded?'close':'expand');
 b.title=expanded?'확대 닫기':'그림 확대';b.setAttribute('aria-label',b.title);
 document.body.classList.toggle('zoom',expanded);
 if(!expanded)halt();
}
async function copy(text){
 try{await navigator.clipboard.writeText(text);toast('복사했어요.');}
 catch{window.prompt('복사할 내용',text);}
}
function practice(){
 if(!session)session={at:0,picks:[],items:[...lessons].sort((a,b)=>Number(!!db[a.id]?.review)-Number(!!db[b.id]?.review))};
 sessions.set(course.id,session);
 const {at,picks,items}=session,l=items[at];
 const title=heading(course.title+' 연습 문제','그림 없이 새 상황을 풀어 보세요. 첫 답을 기준으로 채점해요.','PRACTICE');
 if(!l){
  const missed=items.filter((l,i)=>l.practice.correct!==picks[i]);
  app.innerHTML=title+`<section class="exercise"><h2>${items.length}문제 중 ${items.length-missed.length}문제를 맞혔어요.</h2>
    ${missed.map(l=>`<a href="${link(l)}" class="chapter">${l.name} 복습하기 ${icon('next')}</a>`).join('')}
    <div class="row"><button class="outline" data-action="restart">전체 다시 풀기</button>${missed.length?'<button data-action="retry" class="primary">오답 다시 풀기</button>':'<a class="primary" href="'+$('#room').hash+'">강의실로</a>'}</div></section>`;
  return;
 }
 const q=l.practice, pick=picks[at],locked=pick!==undefined,ok=pick===q.correct;
 app.innerHTML=title+`<section class="exercise">
  <div class="row"><strong>${l.name}</strong>${at+1} / ${items.length}</div>
  <progress value="${at+Number(locked)}" max="${items.length}"></progress>
  ${l.variant?'<p class="context">'+escape(l.steps[0].body)+' '+escape(l.steps[1].body)+'</p>':''}
  <h2>${escape(q.prompt)}</h2>${choices(q,pick,locked)}
  <div role="status" class="feedback ${ok?'yes':''}">${locked?escape((ok?'정답이에요! ':'정답은 '+q.options[q.correct]+'입니다. ')+q.why):''}</div>
  <div class="row"><a href="${link(l)}">강의 다시 보기</a>
  <button class="primary" data-action="more" ${locked?'':'disabled'}>${at===items.length-1?'결과 보기':'다음 문제'} ${icon('next')}</button></div></section>`;
}
function reference(){
 const entries=dictionary.map(([id,cmd,desc])=>['#/git/'+id+'/1','Git',cmd,desc,aliases.git]);
 for(const l of all.filter(l=>l.variant))entries.push([link(l),courseFor(l.group).title+' '+l.code,l.name,l.steps[3].body,keywords(l)]);
 app.innerHTML=heading('개념 사전','명령어와 개념을 찾고, 항목을 눌러 해당 강의로 이동하세요.','REFERENCE')+
 `<input type="search" aria-label="개념 검색" placeholder="개념이나 설명 검색 · 예를 들어 diff, DSL, 구독">
 <div class="dictionary">${entries.map(([href,tag,name,desc])=>`<a href="${href}"><code><small>${tag}</small>${escape(name)}</code><span>${escape(desc)}</span>${icon('next')}</a>`).join('')}</div><p id="empty" hidden>일치하는 항목이 없어요. 다른 단어로 검색해 보세요.</p>`;
 $('#app input').oninput=e=>{
   const q=e.target.value.trim().toLowerCase();
   $$('.dictionary a').forEach((a,i)=>a.hidden=!a.textContent.toLowerCase().includes(q)&&!entries[i][4].includes(q));
   $('#empty').hidden=!!$('.dictionary a:not([hidden])');
 };
}
function route(){
 lab=comparison=null;
 const [part,id]=location.hash.slice(2).split('/');
 const auto=autoHash===location.hash;
 autoHash=null;
 if(!auto){halt();expanded=false;document.body.classList.remove('zoom');}
 modal.close();
 mode=part==='practice'||part==='reference'?part:'room';
 if(mode==='room'){
  ({course,lesson,index}=resolveLesson(location.hash));
  lessons=course.lessons;
  step=lesson.steps[index];answer=null;
  db.last=link(lesson,index);save();
  if(location.hash!==db.last)history.replaceState(null,'',db.last);
  renderRoom();schedule();
 }else {
   lastScene=null;
   if(mode==='practice'){
     course=courseFor(id);lessons=course.lessons;
     session=sessions.get(course.id)||null;
     practice();
   }else reference();
 }
 const prev=validHash(db.last)?resolveLesson(db.last):null;
 $('#room').href=prev&&(mode==='reference'||prev.course===course)?db.last:link(lessons[0]);
 $('#practice').href=exerciseLink(course);
 updateBar();
 $$('header nav a').forEach(a=>a.id===mode?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 document.title=$('h1').textContent+' · Basic Visualized';
 if(!auto)window.scrollTo(0,0);
}
function pick(n){
 if(mode==='practice'){
  const l=session.items[session.at], correct=n===l.practice.correct;
  session.picks[session.at]=n;
  db[l.id]={...db[l.id],review:correct};
  save();practice();return;
 }
 answer=n;
 const old=db[lesson.id]||{},ok=n===step.question.correct;
 db[lesson.id]={...old,tried:true,first:old.tried?old.first:ok,solved:old.solved||ok};
 save();
 $('.card').outerHTML=card();
 $('.stepbar').outerHTML=nav();
 $('.heading .outline span').textContent=done()+' / '+lessons.length;
 if(ok)$('[data-action="next"]').focus({preventScroll:true});
 else $$('.card .option')[n].focus({preventScroll:true});
}
function openLab(){
 halt();
 if(lesson.variant)comparison=experiment(lesson).fields.map(()=>0);
 else lab=[...step.view];
 $('.workspace').innerHTML=stage()+(comparison?compareCard():laboratory(lab,'너비를 선택하면 작업 폴더에 저장돼요.'));
 $('.stepbar').hidden=true;
 $('.foot').innerHTML='<span>학습용 시뮬레이션 · 예시 코드를 실제로 실행하지 않아요.</span>';
 if(matchMedia('(max-width:820px)').matches) $('.workspace').scrollIntoView();
}
function runLab(button){
 const action=Number(button.dataset.test)||button.dataset.test;
 const prev=lab;
 lab=transition(lab,action);
 const msg={
   add:'현재 파일을 스테이징 영역에 담았어요.',
   unstage:'작업 파일은 유지하고 스테이징을 취소했어요.',
   commit:lab[2]+'px가 커밋됐어요.'
 };
 $('.scene').innerHTML=snapshot(lab,{command:''});
 animateChange(prev,lab);
 $('.card').outerHTML=laboratory(lab,msg[action]||action+'px로 저장했어요.');
 const next=$('[data-test="'+action+'"]');
 if(!next.disabled)next.focus({preventScroll:true});
}
app.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!e.target.closest('.popover'))$('.popover')?.remove();
 if(!b)return;
 if(b.dataset.test)return runLab(b);
 if(b.hasAttribute('data-field')){
   const {field,choice}=b.dataset;
   comparison[field]=Number(choice);
   $('.scene').innerHTML=trialScene();
   $('.card').outerHTML=compareCard();
   $(`[data-field="${field}"][data-choice="${choice}"]`).focus({preventScroll:true});
   return;
 }
 if(b.dataset.info||b.hasAttribute('data-inspect')){
   halt();const box=document.createElement('div');box.className='popover';box.setAttribute('role','status');
   const i=Number(b.dataset.inspect);
   const detail=b.dataset.info||(comparison?trial().values[i]+' · '+trial().text:
     i===2&&index<3?'결과를 먼저 예측한 뒤 마지막 단계에서 확인해 보세요.':lesson.steps[i===2?3:i].body);
   box.innerHTML=`<strong>${escape(b.querySelector('.objname').textContent)}</strong>${btn('dismiss','close','닫기')}<p>${escape(detail)}</p>`;
   $('.board').append(box);return;
 }
 if(b.hasAttribute('data-pick')){pick(Number(b.dataset.pick));return;}
 switch(b.dataset.action){
  case 'lab':if(lab||comparison){lab=comparison=null;renderRoom();}else openLab();break;
  case 'dismiss':$('.popover')?.remove();break;
  case 'menu':courseMenu();break;
  case 'play':togglePlay();break;
  case 'speed':speed=({1:1.5,1.5:2,2:0.5,0.5:1})[speed];b.textContent=speed+'×';schedule();break;
  case 'expand':toggleZoom();break;
  case 'prev':go(index-1);break;
  case 'next':go(index+1);break;
  case 'reset':halt();if(expanded)toggleZoom();if(lab||comparison)openLab();else if(index)go(0);else renderRoom();break;
  case 'link':copy(location.href);break;
  case 'copy':copy(step.command);break;
  case 'more':session.at++;practice();window.scrollTo(0,0);break;
  case 'retry':session={at:0,picks:[],items:session.items.filter((l,i)=>l.practice.correct!==session.picks[i])};practice();break;
  case 'restart':session=null;practice();break;
 }
});
document.addEventListener('keydown',e=>{
 if(modal.open||mode!=='room'||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'){if($('.popover'))$('.popover').remove();else if(expanded)toggleZoom();return;}
 if(e.key===' '&&!e.target.closest('button,a')){e.preventDefault();togglePlay();}
 if(expanded||lab||comparison)return;
 if(e.key==='ArrowLeft')go(index-1);
 if(e.key==='ArrowRight'&&!$('[data-action="next"]').disabled)go(index+1);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});
window.addEventListener('hashchange',route);
if(!location.hash&&validHash(db.last))history.replaceState(null,'',db.last);
route();
