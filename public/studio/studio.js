import {icon} from '../icons.js';
import {boot,reset} from './runtime.js';
import {prepare,snapshot,git} from './project.js';
import {startTerminal} from './console.js';
import {esc,short,diffView,details,takeSide,graphHtml} from './view.js';
import {requests,request} from './requests.js';
import {labs} from './labs.js';

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const back=params.get('back');
if(back?.startsWith('#/'))$('back').href='../'+back;
let lab=Object.hasOwn(labs,params.get('lab'))?params.get('lab'):'git';
let vm,terminal,state,selection,dirty=false,revision=0,notice,refreshing,again=false;
let query=labs.sql.steps[0][2],queryResult='',queryFailed=false;
let resetting=false;

function toast(text){
  clearTimeout(notice);$('toast').textContent=text;$('toast').hidden=false;
  notice=setTimeout(()=>$('toast').hidden=true,3700);
}
function report(error){toast(error.message||String(error));}
function action(fn){return async e=>{try{await fn(e);}catch(error){report(error);}}}
function panel(name){
  document.body.dataset.panel=document.body.dataset.panel===name?'':name;
  $('veil').hidden=!document.body.dataset.panel;
}
function hidePanels(){document.body.dataset.panel='';$('veil').hidden=true;}
function discard(){
  if(dirty&&!confirm('저장하지 않은 편집 내용을 버릴까요?'))return false;
  dirty=false;return true;
}
function layout(){
  $('labs').innerHTML=Object.entries(labs).map(([id,l])=>
    `<button data-lab="${id}" aria-pressed="${lab===id}">${icon(l.symbol,17)}${l.label}</button>`).join('');
  const l=labs[lab];
  $('guide').innerHTML=`<div class="kicker">${icon('book',17)} 실습 안내</div><h2>${l.title}</h2>
    <p>${l.text}</p><div class="tip">${lab==='http'?'예시 선택 → 요청 보내기':lab==='sql'?'예시 선택 → SQL 편집 → 실행':'예시 선택 → 터미널에서 Enter'}</div>`+
    l.steps.map(([title,blurb,...commands],i)=>`<section class="exercise"><h3><small>${i+1}</small>${title}</h3>
      <p>${blurb}</p>${commands.map((cmd,j)=>`<button class="snippet" data-cmd="${i}-${j+2}"><code>${esc(cmd)}</code>${icon('next',15)}</button>`).join('')}</section>`).join('')+
    '<p class="scope">이 브라우저에 자동 저장됩니다. 원격 연결과 PC 파일 접근은 제공하지 않습니다. 개인 정보나 인증 정보를 입력하지 마세요.</p>';
}
function drawTree(){
  const {entries,commits,branch,merging,files}=state;
  $('branch').innerHTML=icon('branch',17)+`<b>${esc(branch)}</b>${merging?'<span class="warn">병합 중</span>':''}`;
  $('changes').innerHTML=Object.entries({conflict:'병합 충돌',index:'스테이징된 변경',work:'변경 사항'}).map(([kind,label])=>{
    const subset=entries.filter(r=>r.kind===kind);
    if(!subset.length&&kind==='conflict')return '';
    const staged=kind==='index';
    return `<section><h3>${label}<small>${subset.length}</small></h3>`+
      (subset.map(row=>{
        const i=entries.indexOf(row),op=staged?'스테이징 취소':'스테이징';
        return `<div class="file" data-kind="${kind}" data-path="${esc(row.path)}">
          <button data-entry="${i}" title="${esc(row.path)}"><i class="flag ${row.flag==='!'?'bad':''}">${row.flag}</i><span>${esc(row.path)}</span></button>
          <button data-stage="${i}" title="${op}" aria-label="${esc(row.path)} ${op}">${staged?'−':'+'}</button></div>`;
      }).join('')||'<small class="empty">변경 없음</small>')+'</section>';
  }).join('');
  $('commit').querySelector('button').disabled=entries.some(r=>r.kind==='conflict')||
    !(merging||entries.some(r=>r.kind==='index'));
  $('files').innerHTML=files.map((f,i)=>`<button data-open="${i}">${esc(f)}</button>`).join('');
  $('count').textContent='모든 브랜치 · '+(commits.length===60?'최근 60개':commits.length+'개');
  const graph=graphHtml(commits);
  $('commits').innerHTML=commits.map((c,i)=>`<button data-commit="${i}" class="node ${c.parents.length>1?'merged':''}" title="${esc(c.body)}">
   ${graph[i]}<div><strong>${esc(c.title)}</strong>
   <span><code>${short(c.hash)}</code>${c.refs?'<em>'+esc(c.refs)+'</em>':''}${c.parents.length>1?'<em>병합</em>':''}</span></div></button>`).join('');
  mark();
}
function mark(){
  for(const el of document.querySelectorAll('.file'))el.classList.toggle('selected',
    selection?.path===el.dataset.path&&selection?.kind===el.dataset.kind);
  for(const el of document.querySelectorAll('.node'))el.classList.toggle('selected',
    selection?.hash===state.commits[el.dataset.commit].hash);
}
function pick(){
  return state.entries.find(x=>x.kind==='conflict')||state.entries.find(x=>x.kind==='work')||
    state.entries[0]||state.commits.find(c=>c.refs.includes('HEAD'))||state.commits[0];
}
async function sync(){
  if(refreshing){again=true;return refreshing;}
  refreshing=(async()=>{
    do{
      again=false;
      $('activity').textContent='동기화 중';
      try{
        state=await snapshot(vm.run);
        drawTree();
        if(!dirty&&!['sql','http'].includes(lab)){
          const current=selection?.kind==='file'&&state.files.includes(selection.path)?selection:
            state.entries.find(x=>x.kind===selection?.kind&&x.path===selection?.path);
          const conflict=state.entries.find(row=>row.kind==='conflict');
          const previous=selection?.hash && state.commits.find(c=>c.hash===selection.hash);
          const pinned=previous&&!selection.refs.includes('HEAD')&&!state.entries.length;
          await show(conflict||current||(pinned?previous:pick()));
        }
        $('activity').textContent=state.merging?'병합 진행 중':'동기화 완료';
      }catch(e){$('activity').textContent='동기화 실패';report(e);}
    }while(again);
  })().finally(()=>refreshing=null);
  return refreshing;
}

async function fileText(path){
  const res=await vm.run(['head','-c','262145','--',path]);
  if(res.code)throw Error(res.err||'파일을 열 수 없습니다.');
  if(res.out.includes('\0')||new TextEncoder().encode(res.out).length>262144)
    throw Error('편집기는 256 KiB 이하의 텍스트만 지원합니다.');
  return res.out;
}
function setTabs(mode,title,hint){
  $('title').textContent=title;
  $('context').textContent=hint;
  $('diff').parentElement.hidden=mode==='commit'||mode==='sql';
  $('diff').setAttribute('aria-pressed',mode==='diff');
  $('edit').setAttribute('aria-pressed',mode==='edit');
  $('panel').className=mode;
}
async function show(row,edit=false){
  const ticket=++revision;
  selection=row;mark();
  if(!row){setTabs('commit','photo','변경이 없습니다.');$('panel').replaceChildren();return;}
  const {hash,kind,path,from,flag}=row;
  const stage=kind==='index',conflict=kind==='conflict';
  const pair=stage?'HEAD → 스테이징':conflict?'충돌 · 편집 후 저장하고 스테이징하세요':'스테이징 → 작업 폴더';
  if(edit||kind==='file'){
    const text=await fileText(path);
    if(ticket!==revision)return;
    setTabs('edit',path,'작업 폴더 · Ctrl S로 저장');
    $('panel').innerHTML=`<div class="editbar">${conflict?'<button id="ours">현재 변경 유지</button><button id="theirs">가져온 변경 유지</button>':''}
      <button id="save" class="primary">저장</button></div><textarea id="editor" aria-label="파일 내용" spellcheck="false"></textarea>`;
    const editor=$('editor');
    editor.value=text;
    editor.oninput=()=>{dirty=true;$('save').textContent='저장 •';};
    if(conflict)for(const id of ['ours','theirs'])$(id).onclick=()=>{
      editor.value=takeSide(editor.value,id==='theirs');editor.oninput();
    };
    $('save').onclick=action(async()=>{
      if(await fileText(path)!==text)throw Error('터미널에서 파일이 바뀌었습니다. 편집 내용을 복사한 뒤 다시 열어 주세요.');
      const written=await vm.run(['bash','-c','cat > "$1"','editor',path],{stdin:new TextEncoder().encode(editor.value)});
      if(written.code)throw Error(written.err);
      dirty=false;selection=null;toast('작업 폴더에 저장했습니다.');await sync();
    });
    return;
  }
  const args=hash?git('show','--format=','--first-parent','--diff-merges=first-parent',hash):
    flag==='?'?git('diff','--no-index','--','/dev/null',path):
    git('diff',...(stage?['--staged']:conflict?['--ours']:[]),'--',...(from?[from]:[]),path);
  const result=await vm.run(args);
  if(ticket!==revision||dirty||lab==='sql')return;
  setTabs(hash?'commit':'diff',hash?'커밋 '+short(hash):path,hash?'변경 내역 · '+(row.parents.length>1?'첫 부모 기준':'커밋 기준'):pair);
  const patch=result.out?diffView(result.out):null;
  if(patch)$('context').insertAdjacentHTML('beforeend',`<span class="totals"><b>+${patch.added}</b> <b>−${patch.removed}</b></span>`);
  $('panel').innerHTML=(hash?details(row):'')+(patch?.html||'<p class="nothing">'+esc(result.err||'표시할 변경이 없습니다.')+'</p>');
  $('panel').scrollTop=0;
}

function http(index=0){
  revision++;
  setTabs('sql','HTTP · /studio/','같은 사이트의 예제 응답을 확인합니다.');
  $('panel').innerHTML='<div class="editbar"><select aria-label="요청 선택" id="request"></select><button class="primary" id="send">요청 보내기</button></div><pre id="result" aria-live="polite">응답 헤더와 본문이 여기에 표시됩니다.</pre>';
  requests.forEach(r=>$('request').add(new Option(r.method+' '+r.url+(r.conditional?' · ETag':''))));
  $('request').selectedIndex=index;
  const result=$('result'),button=$('send');
  button.onclick=action(async()=>{
    button.disabled=true;
    try{result.textContent=await request($('request').selectedIndex);}
    finally{button.disabled=false;}
  });
}
function sql(){
  revision++;
  setTabs('sql','photo.db','SQLite · photo (id, title, width)');
  $('panel').innerHTML=`<div class="editbar"><small>Ctrl + Enter</small><button id="execute" class="primary">SQL 실행</button></div>
    <textarea spellcheck="false" id="query" aria-label="SQL 편집기"></textarea>
    <pre id="result" aria-live="polite"></pre>`;
  $('query').value=query;
  $('query').oninput=()=>query=$('query').value;
  $('result').textContent=queryResult||'실행 결과가 여기에 표시됩니다.';
  $('result').classList.toggle('bad',queryFailed);
  $('execute').onclick=action(async()=>{
    const button=$('execute');
    button.disabled=true;
    try{
      const res=await vm.run(['sqlite3','-batch','-bail','-header','-column','photo.db'],
        {stdin:new TextEncoder().encode(query+'\n')});
      queryResult=(res.out+res.err).slice(0,100000)||'실행 완료';
      queryFailed=Boolean(res.code);
      if($('execute')===button){
        $('result').textContent=queryResult;
        $('result').classList.toggle('bad',queryFailed);
      }
      await sync();
    }finally{button.disabled=false;}
  });
}
async function choose(id){
  lab=id;layout();hidePanels();
  const url=new URL(location.href);url.searchParams.set('lab',id);history.replaceState(null,'',url);
  if(id==='http')http();
  else if(id==='sql')sql();
  else if(id==='test'&&state.files.includes('check.sh'))await show({kind:'file',path:'check.sh'});
  else await show(pick());
}
function leaveTool(){
  if(['sql','http'].includes(lab)){
    lab='git';layout();
    const url=new URL(location.href);url.searchParams.set('lab',lab);history.replaceState(null,'',url);
  }
}
async function mutate(args){
  if(dirty)throw Error('먼저 편집한 파일을 저장하세요.');
  $('activity').textContent='Git 실행 중';
  const res=await vm.run(['git','--literal-pathspecs',...args]);
  if(res.code)throw Error(res.err||res.out);
  selection=null;await sync();
}
function wire(){
  $('history').onclick=action(()=>terminal.insert('history',true));
  $('interrupt').onclick=()=>terminal.interrupt();
  $('clear').onclick=()=>terminal.clear();
  $('grow').onclick=()=>{document.body.classList.toggle('big');terminal.focus();};
  $('refresh').onclick=sync;
  $('drawer-open').onclick=()=>panel('files');
  $('guide-open').onclick=()=>panel('help');
  $('veil').onclick=hidePanels;
  $('edit').onclick=action(()=>{if(selection?.path&&!dirty)return show(selection,true);});
  $('diff').onclick=action(()=>{
    if(discard())return show(selection?.kind==='file'?state.entries.find(x=>x.path===selection.path)||pick():selection);
  });
  $('commit').onsubmit=action(async e=>{
    e.preventDefault();
    if(!$('message').value.trim())throw Error('메시지를 입력해 주세요.');
    await mutate(['commit','-m',$('message').value.trim()]);
    $('message').value='';
    await show(state.commits.find(c=>c.refs.includes('HEAD'))||pick());
    hidePanels();
  });
  document.addEventListener('click',action(async e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const d=b.dataset;
    if(d.cmd){
      const [i,j]=d.cmd.split('-');
      const value=labs[lab].steps[i][j];
      if(lab==='http')http(Number(i)===0?Number(j)-2:Number(i)+1);
      else if(lab==='sql'){query=value;queryResult='';queryFailed=false;sql();$('query').focus();}
      else terminal.insert(value);
      hidePanels();
    }else if(d.lab&&discard())await choose(d.lab);
    else if(d.stage){
      const row=state.entries[d.stage];
      const names=row.from?[row.from,row.path]:[row.path];
      await mutate(row.kind==='index'?['restore','--staged','--',...names]:['add','--',...names]);
    }else if((d.entry||d.open||d.commit||d.parent)&&discard()){
      const row=d.entry?state.entries[d.entry]:d.open?{path:state.files[d.open],kind:'file'}:
        d.parent?state.commits.find(c=>c.hash===d.parent):state.commits[d.commit];
      if(!row)throw Error('git show 명령으로 이전 기록을 확인하세요.');
      leaveTool();hidePanels();document.body.classList.remove('big');
      await show(row);
    }
  }));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')hidePanels();
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&$('save')){e.preventDefault();$('save').click();}
    if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&$('execute')){e.preventDefault();$('execute').click();}
  });
  window.addEventListener('beforeunload',e=>{if(dirty&&!resetting){e.preventDefault();e.returnValue='';}});
}

function errorScreen(error){
  $('loading').hidden=false;$('meter').hidden=true;
  $('progress').textContent=error.message||String(error);
  $('recovery').hidden=false;
}
async function clearAll(){
  if(!confirm('실습실의 파일, 커밋, SQL 데이터, 명령 기록을 지우고 처음부터 시작할까요? 강의 진도는 유지됩니다.'))return;
  resetting=true;
  try{
    terminal?.close();await vm?.kernel.terminate();
    await reset();location.reload();
  }catch(error){errorScreen(error);}
}
$('reset').onclick=$('wipe').onclick=clearAll;
$('retry').onclick=()=>location.reload();

async function start(){
  for(const [id,key] of Object.entries({'drawer-open':'branch','guide-open':'book',clear:'replay',grow:'expand',refresh:'replay'}))$(id).innerHTML=icon(key,16);
  $('terminal-label').innerHTML=icon('terminal',17)+' Bash';
  $('repo').innerHTML=icon('branch',16)+' 소스 제어';
  layout();
  vm=await boot(text=>$('progress').textContent=text);
  await prepare(vm.run);
  $('progress').textContent='변경 사항과 커밋 기록을 읽는 중';
  terminal=await startTerminal(vm.kernel,(code,userCommand)=>{
    $('exit-code').textContent=userCommand?'exit '+code:'';
    $('exit-code').className=code?'bad':'ok';
    if(userCommand)sync();
  });
  await sync();
  if(lab==='http')http();
  if(lab==='sql')sql();
  if(lab==='test'&&state?.files.includes('check.sh'))await show({kind:'file',path:'check.sh'});
  wire();
  $('loading').hidden=true;
  $('ready').textContent='브라우저에 저장 · Git 2.56.1';
  if(matchMedia('(min-width: 800px)').matches)terminal.focus();
}
async function lockedStart(lock){
  if(!lock){
    $('wipe').hidden=true;
    throw Error('다른 탭에서 실습 중입니다. 먼저 사용 중인 실습 탭을 닫은 뒤 다시 열어 주세요.');
  }
  try{await start();}catch(e){console.error(e);errorScreen(e);}
  await new Promise(()=>{});
}
if(navigator.locks)navigator.locks.request('basic-studio-v1',{ifAvailable:true},lockedStart).catch(errorScreen);
else errorScreen(Error('최신 Chrome 또는 Edge에서 HTTPS로 열어 주세요.'));
