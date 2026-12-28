export const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const short=hash=>hash.slice(0,7);

export function diffView(text){
  let old=0,next=0,chunk=false,added=0,removed=0;
  const html=text.trimEnd().split('\n').map(line=>{
    if(line.startsWith('diff --')){
      chunk=false;
      return '<div class="df-file">'+esc(line.replace(/^diff --git a\/.* b\//,'').replace(/^diff --cc /,''))+'</div>';
    }
    if(!chunk&&/^(index |--- |\+\+\+ )/.test(line))return '';
    const range=line.match(/^@@ -(\d+)(,\d+)? \+(\d+)/);
    if(range){old=Number(range[1]);next=Number(range[3]);chunk=true;}
    if(!chunk||line.startsWith('@@')||line.startsWith('\\'))return '<div class="hunk">'+esc(line)+'</div>';
    const plus=line[0]==='+',minus=line[0]==='-';
    if(plus)added++;
    if(minus)removed++;
    return `<div class="line ${plus?'add':minus?'del':''}"><i>${plus?'':old++}</i><i>${minus?'':next++}</i><b>${plus?'+':minus?'−':' '}</b><code>${esc(line.slice(1))}</code></div>`;
  }).join('');
  return {html:'<div class="patch">'+html+'</div>',added,removed};
}
export function takeSide(text,theirs){
  return text.replace(/^<<<<<<< .*\n([\s\S]*?)^=======\n([\s\S]*?)^>>>>>>> .*?(\n|$)/gm,(_,ours,other)=>theirs?other:ours);
}

export function details(c){
  const parent=c.parents.length>1?'병합 · 부모 '+c.parents.length+'개':c.parents.length?'부모':'첫 커밋';
  return `<div class="commit-card"><strong>${esc(c.body.trim())}</strong>
    <p>${esc(c.author)} · ${esc(c.date)}</p>
    <code>${esc(c.hash)}</code>
    <p>${parent} ${c.parents.map(h=>'<button data-parent="'+esc(h)+'">'+esc(short(h))+'</button>').join(' ')}</p></div>`;
}

// git log --date-order guarantees children precede their parents. Each occupied
// column is waiting for one parent. Reuse that column if another child joins it.
export function graphRows(commits){
  const lanes=[];
  function reserve(hash,preferred){
    let lane=lanes.indexOf(hash);
    if(lane>=0)return lane;
    lane=preferred??lanes.indexOf(null);
    if(lane<0)lane=lanes.length;
    lanes[lane]=hash;
    return lane;
  }
  const rows=commits.map(({hash,parents})=>{
    const incoming=lanes.slice();
    const column=reserve(hash);
    lanes[column]=null;
    const targets=parents.map((parent,i)=>reserve(parent,i===0?column:undefined));
    return {column,incoming,targets};
  });
  return {width:lanes.length,rows};
}

export function graphHtml(commits){
  const {width,rows}=graphRows(commits);
  // If the graph gets too wide, keep the parent links on the commit card.
  const simple=width>5;
  const x=i=>10+i*13;
  const size=x(simple?1:width);
  const colors=['#b0a0ff','#69d9b2','#efa35f','#72bcff','#fc8caf'];
  return rows.map(({column,incoming,targets})=>{
    let lines='';
    if(!simple){
      incoming.forEach((hash,i)=>{
        if(hash)lines+='<path stroke="'+colors[i]+'" d="M'+x(i)+' 0 V'+(column===i?30:60)+'"/>';
      });
      for(const i of targets){
        lines+='<path stroke="'+colors[i]+'" d="M'+x(column)+' 30 C'+x(column)+' 45 '+x(i)+' 45 '+x(i)+' 60"/>';
      }
    }
    const c=simple?0:column;
    return '<svg aria-hidden="true" class="graph" width="'+size+'" viewBox="0 0 '+size+' 60" preserveAspectRatio="none" fill="none" stroke-width="1.6">'+lines+
      '<circle cx="'+x(c)+'" cy="30" r="3.6" fill="#171a21" stroke="'+colors[c]+'"/></svg>';
  });
}
