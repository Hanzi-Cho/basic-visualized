import { lessons } from './course.js';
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
const link = (l,i=0) => '#/git/'+l.id+'/'+(i+1);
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
 return `<div class="heading"><div><div class="eyebrow">${icon('git',17)} Git 기초 <span>/</span> ${tag}</div>
 <h1>${name}</h1><p>${summary}</p></div>
 <button data-action="menu" class="outline">${icon('list')}강의 목록 <span>${done()} / ${lessons.length}</span>${icon('down',16)}</button></div>`;
}
function courseMenu(){
  halt();
  modal.innerHTML=`<div class="row"><h2 id="course-title">Git 기초</h2>${btn('close','close','닫기')}</div>
    <p class="muted">예측 문제 해결　${done()} / ${lessons.length}강</p>
    <progress max="${lessons.length}" value="${done()}"></progress>
    ${lessons.map((l,i)=>`<a href="${link(l)}" class="chapter ${mode==='room'&&lesson===l?'active':''}">
    <span>${pad(i+1)}</span>${l.name}<small>${state(l)||l.steps.length+'단계'}</small>${icon(passed(l)?'check':'next',17)}</a>`).join('')}
    <p class="muted">${persistent?'이 브라우저에 학습 진도가 저장돼요.':'저장이 차단되어 지금 열린 탭에서만 진도가 유지돼요.'}</p>`;
  modal.showModal();
}
modal.onclick=e=>{if(e.target===modal||e.target.closest('a,button')) modal.close()};
function choices(q,pick,locked=false){
 return `<div class="answers">${q.options.map((opt,i)=>{
   const marked=pick===i, correct=marked&&i===q.correct;
   return `<button data-pick="${i}" class="option ${marked?(correct?'right':'wrong'):''}" ${locked?'disabled':''}>
   <span>${marked?icon(correct?'check':'close',16):String.fromCharCode(65+i)}</span>${opt}</button>`;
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
 const tip=tips[lesson.id][index]||'그림과 명령 결과를 함께 보세요. 아래에서 이전 단계로 돌아가 차이를 확인할 수 있어요.';
 const code=`<div class="console"><div><span>Terminal</span>${btn('copy','copy','명령어 복사')}</div>
 <pre>${step.command.split('\n').map(c=>'<span class="prompt">$</span> '+escape(c)).join('\n')}${step.output?'<samp>'+escape(step.output)+'</samp>':''}</pre></div>`;
 return `<article class="card">
  <div class="row"><span class="badge">${q?icon('target',16)+' 결과 예측':index===lesson.steps.length-1?icon('check',16)+' 정리':icon('book',16)+' 개념 익히기'}</span>
  <span class="count">${index+1} / ${lesson.steps.length} 단계</span></div>
  <h2>${step.title}</h2><p>${fmt(step.body)}</p>${q?'':code}
  ${q?`<div class="quiz"><h3>${q.prompt}</h3>${choices(q,answer,ok)}
  <div class="feedback ${ok?'yes':''}" role="status">${answer===null?'':ok?'정답이에요! '+q.why:'다시 생각해 보세요. '+hint()}</div></div>`:
  `<div class="tip">${icon('bulb',19)}<div><strong>기억해 두세요</strong><p>${tip}</p></div></div>`}
 </article>`;
}
function hint(){
 return ['작업 폴더를 마지막으로 저장한 시점과 add한 시점은 달라요.','옵션 없이 쓰는 diff와 비교하는 곳이 달라요.','HEAD가 가리키는 브랜치를 찾아보세요.','수정이 끝났다는 표시를 인덱스에 남겨야 해요.','커밋에는 부모 정보도 들어가요.','기록을 유지하면서 변경만 반대로 적용해 보세요.'][lessons.indexOf(lesson)];
}
function stage(){
 const v=lab||step.view,file=Array.isArray(v);
 return `<section class="board ${expanded?'expanded':''}" aria-label="Git 시각화">
  <div class="row boardtop"><div class="legend">${icon('branch',16)} ${branch(v)} <i></i> ${file?'Preview.java':'커밋 그래프'}</div>
  <div>${file&&!expanded?'<button class="labbtn" data-action="lab">'+(lab?'강의로':'직접 실험')+'</button>':''}${lab?'':btn('link','link','장면 링크 복사')}${btn('expand',expanded?'close':'expand',expanded?'확대 닫기':'그림 확대')}</div></div>
  <div class="scene">${file?snapshot(v,lab?{command:''}:step):graph(v)}</div>
  <div class="row controls">
    <div>${btn('reset','replay',lab?'실험 초기화':'첫 단계로')}${lab?'<small>실험 초기화</small>':btn('play',playing?'pause':'play',playing?'일시 정지':'자동 재생','play')+
    '<button class="rate" data-action="speed" title="재생 속도">'+speed+'×</button>'}</div>
    <span class="guide">${file?icon('info',16)+'그림을 눌러 자세히 보기':'A, B, C는 커밋 이름이에요'}</span>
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
 app.innerHTML=heading(lesson.name,lesson.intro,'LESSON '+pad(lessons.indexOf(lesson)+1))+
  '<div class="workspace">'+stage()+card()+'</div>'+nav()+
  `<div class="foot"><span>${persistent?'Git 시뮬레이션 · 명령 결과는 핵심만 표시합니다.':'브라우저 저장이 차단되어 진도는 이 탭에서만 유지됩니다.'}</span><span><kbd>←</kbd><kbd>→</kbd> 단계 이동　<kbd>Space</kbd> 재생</span></div>`;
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
   n>=lesson.steps.length?(lessons[i+1]?link(lessons[i+1]):'#/practice'):link(lesson,n);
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
 if(lab)return;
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
 const {at,picks,items}=session,l=items[at];
 const title=heading('연습 문제','그림 없이 새 상황을 풀어 보세요. 첫 답을 기준으로 채점해요.','PRACTICE');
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
  <h2>${q.prompt}</h2>${choices(q,pick,locked)}
  <div role="status" class="feedback ${ok?'yes':''}">${locked?(ok?'정답이에요! ':'정답은 '+q.options[q.correct]+'입니다. ')+q.why:''}</div>
  <div class="row"><a href="${link(l)}">강의 다시 보기</a>
  <button class="primary" data-action="more" ${locked?'':'disabled'}>${at===items.length-1?'결과 보기':'다음 문제'} ${icon('next')}</button></div></section>`;
}
function reference(){
 app.innerHTML=heading('명령어 사전','필요한 명령을 찾아보고 해당 강의에서 동작을 확인하세요.','REFERENCE')+
 `<input type="search" aria-label="명령어 검색" placeholder="명령어나 설명 검색 · 예를 들어 diff, 브랜치">
 <div class="dictionary">${dictionary.map(([id,cmd,desc])=>`<a href="#/git/${id}/1"><code>${cmd}</code><span>${desc}</span>${icon('next')}</a>`).join('')}</div><p id="empty" hidden>일치하는 명령이 없어요. 다른 단어로 검색해 보세요.</p>`;
 $('input').oninput=e=>{
   const q=e.target.value.trim().toLowerCase();
   $$('.dictionary a').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(q));
   $('#empty').hidden=!!$('.dictionary a:not([hidden])');
 };
}
function route(){
 lab=null;
 const [part,id,n]=location.hash.slice(2).split('/');
 const auto=autoHash===location.hash;
 autoHash=null;
 if(!auto){halt();expanded=false;document.body.classList.remove('zoom');}
 modal.close();
 mode=part==='practice'||part==='reference'?part:'room';
 if(mode==='room'){
  lesson=lessons.find(l=>l.id===id)||lessons[0];
  index=Math.max(0,Math.min(lesson.steps.length-1,Number.parseInt(n,10)-1||0));
  step=lesson.steps[index];answer=null;
  db.last=link(lesson,index);save();
  if(location.hash!==db.last)history.replaceState(null,'',db.last);
  renderRoom();schedule();
 }else {
   lastScene=null;
   if(mode==='practice')practice();else reference();
 }
 $('#room').href=lessons.flatMap(l=>l.steps.map((_,i)=>link(l,i))).includes(db.last)?db.last:link(lessons[0]);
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
 lab=[...step.view];
 $('.workspace').innerHTML=stage()+laboratory(lab,'너비를 선택하면 작업 폴더에 저장돼요.');
 $('.stepbar').hidden=true;
 $('.foot').innerHTML='<span>가상 실험 · 실제 저장소는 바뀌지 않아요.</span>';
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
 if(b.dataset.info){
   halt();const box=document.createElement('div');box.className='popover';box.setAttribute('role','status');
   box.innerHTML=`<strong>${b.querySelector('.objname').textContent}</strong>${btn('dismiss','close','닫기')}<p>${b.dataset.info}</p>`;
   $('.board').append(box);return;
 }
 if(b.hasAttribute('data-pick')){pick(Number(b.dataset.pick));return;}
 switch(b.dataset.action){
  case 'lab':if(lab){lab=null;renderRoom();}else openLab();break;
  case 'dismiss':$('.popover')?.remove();break;
  case 'menu':courseMenu();break;
  case 'play':togglePlay();break;
  case 'speed':speed=({1:1.5,1.5:2,2:0.5,0.5:1})[speed];b.textContent=speed+'×';schedule();break;
  case 'expand':toggleZoom();break;
  case 'prev':go(index-1);break;
  case 'next':go(index+1);break;
  case 'reset':halt();if(expanded)toggleZoom();if(lab)openLab();else if(index)go(0);else renderRoom();break;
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
 if(expanded||lab)return;
 if(e.key==='ArrowLeft')go(index-1);
 if(e.key==='ArrowRight'&&!$('[data-action="next"]').disabled)go(index+1);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});
window.addEventListener('hashchange',route);
if(!location.hash&&lessons.some(l=>l.steps.some((_,i)=>link(l,i)===db.last)))history.replaceState(null,'',db.last);
route();
