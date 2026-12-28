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
 const diff=(a,b)=>a===b?'변경 없음':a+' → '+b;
 return `<article class="card lab">
 <div class="row"><span class="badge">직접 실험</span><button data-action="lab" class="exitlab">강의로 돌아가기</button></div>
 <h2>640px를 커밋해 보세요</h2>
 <p>고양이 사진의 너비를 바꾸고, 내 파일과 커밋이 모두 640px가 되게 해 보세요.</p>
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
 <div class="outcome" role="status"><strong>${values.every(n=>n===640)?'성공! 세 공간의 값이 모두 같아요.':feedback}</strong>
 <p>작업 파일 ${work===640?'통과':'실패'}　·　커밋 파일 ${head===640?'통과':'실패'}</p></div>
 </article>`;
}
