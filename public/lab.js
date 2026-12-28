// The exercise models one tracked file, with no conflicts or filters.
export function transition([work,index,head],command) {
  if (command==='add') return [work,work,head];
  if (command==='commit') return [work,index,index];
  if (command==='unstage') return [work,head,head];
  if (Number.isInteger(command)) return [command,index,head];
  throw new Error('지원하지 않는 동작');
}
export function status([work,index,head]){
  if (head===index && index===work) return '';
  return (head===index?' ':'M')+(work===index?' ':'M')+' Preview.java';
}
export function laboratory(values,feedback) {
 const [work,index,head]=values;
 const checks=values.map(n=>n===640);
 const diff=(a,b)=>a===b?'변경 없음':a+' → '+b;
 return `<article class="card lab">
 <div class="row"><span class="badge">직접 실험</span><button data-action="lab" class="exitlab">강의로 돌아가기</button></div>
 <h2>640px를 커밋해 보세요</h2>
 <p>고양이 사진의 너비를 바꾸고, 작업 파일·스테이징·커밋이 모두 640px가 되게 해 보세요.</p>
 <div class="widths">${[160,320,640].map(n=>`<button data-test="${n}" aria-pressed="${work===n}">${n}px</button>`).join('')}</div>
 <div class="operations">
 <button data-test="add" ${work===index?'disabled':''}>git add</button>
 <button data-test="commit" ${index===head?'disabled':''}>git commit</button>
 <button data-test="unstage" ${index===head?'disabled':''}>git restore --staged</button>
 </div>
 <div class="console"><pre><span class="prompt">$</span> git status --short
${status(values)||'(변경 없음)'}</pre>
 <div><code>git diff</code><span>${diff(index,work)}</span></div>
 <div><code>git diff --staged</code><span>${diff(head,index)}</span></div></div>
 <div class="outcome" role="status"><strong>${checks.every(Boolean)?'성공! 세 공간의 값이 모두 같아요.':feedback}</strong>
 <p>${['작업 파일','스테이징','커밋 파일'].map((name,i)=>name+' '+(checks[i]?'통과':'실패')).join(' · ')}</p></div>
 <a class="console-link" href="./studio/?lab=git&amp;back=${encodeURIComponent(globalThis.location?.hash || "#/git/staging/3")}">실전 터미널에서 직접 입력하기 →</a>
 <p>${index===head?'스테이징에 변경이 없어 일반 커밋을 만들 수 없어요.':'지금 git commit을 실행하면 '+index+'px가 기록돼요.'}</p>
 </article>`;
}
