import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,chmodSync,mkdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {dirname,join} from 'node:path';
import {parseStatus,parseCommits,snapshot} from '../public/studio/project.js';
import {diffView,takeSide,graphRows} from '../public/studio/view.js';
import {laboratory} from '../public/lab.js';

test('a staged-only mismatch fails the index check in the short exercise',()=>{
  const html=laboratory([640,320,640],'');
  assert.match(html,/작업 파일 통과 · 스테이징 실패 · 커밋 파일 통과/);
  assert.doesNotMatch(html,/성공!/);
  assert.match(html,/320px가 기록/);
});

test('porcelain preserves both versions and unusual paths',()=>{
  const s=parseStatus('## main\0MM a b\0R  next\0old\0?? 한글\n.txt\0UU both\0');
  assert.equal(s.branch,'main');
  assert.deepEqual(s.entries.map(x=>x.kind),['index','work','index','work','conflict']);
  assert.equal(s.entries[2].from,'old');
  assert.equal(s.entries[3].path,'한글\n.txt');
  const c=parseCommits('a\0b c\0HEAD -> main\0Test\0date\0subject\0subject\n\ndetails\n\0');
  assert.equal(c.length,1);
  assert.deepEqual(c[0].parents,['b','c']);
  assert.match(c[0].body,/details/);
});

test('diff escapes file contents and marks changes even with +++ or --- in the source',()=>{
  const {html,added,removed}=diffView('diff --git a/x b/x\n--- a/x\n+++ b/x\n@@ -1 +1 @@\n--- old\n+++ <svg onload=test>');
  assert.equal(added,1);assert.equal(removed,1);
  assert.match(html,/&lt;svg/);assert.doesNotMatch(html,/<svg/);
  const fragment='<<<<<<< HEAD\nours\n=======\ntheirs\n>>>>>>> wide\n';
  assert.equal(takeSide(fragment+fragment,false),'ours\nours\n');
  assert.equal(takeSide(fragment,true),'theirs\n');
});

test('the shipped seed works with native Git including a clean merge, conflict and resolution',async t=>{
  const root=mkdtempSync(join(tmpdir(),'basic-seed-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const seed=JSON.parse(readFileSync(new URL('../public/studio/seed.json',import.meta.url)));
  for(const [name,data] of Object.entries(seed)){
    assert.match(name,/^home\//);assert.ok(!name.includes('..'));
    const path=join(root,name);
    mkdirSync(dirname(path),{recursive:true});
    writeFileSync(path,Buffer.from(data,'base64'));
  }
  const cwd=join(root,'home/photo');
  chmodSync(join(cwd,'check.sh'),0o755);
  const opts={cwd,encoding:'utf8',env:{PATH:process.env.PATH,HOME:join(root,'home'),GIT_CONFIG_NOSYSTEM:'1'},stdio:'pipe'};
  const git=(...args)=>execFileSync('git',args,opts);
  const run=([cmd,...args])=>{
    try{return {code:0,out:execFileSync(cmd,args,opts)};}
    catch(e){return {code:e.status,out:e.stdout,err:e.stderr};}
  };
  let state=await snapshot(run);
  assert.deepEqual(state.entries.map(x=>[x.kind,x.path]),[['index','Preview.java'],['work','Preview.java']]);
  assert.equal(state.commits.length,4);
  assert.equal(run(['bash','check.sh','work']).code,0);
  assert.equal(run(['bash','check.sh','HEAD']).code,1);
  assert.match(git('show',':Preview.java'),/320/);
  git('add','Preview.java');git('commit','-qm','640px');
  assert.equal(run(['bash','check.sh','HEAD']).code,0);
  git('merge','--no-edit','feature');
  assert.equal(git('rev-list','-1','--parents','HEAD').trim().split(' ').length,3);
  assert.equal(run(['git','merge','wide']).code,1);
  state=await snapshot(run);
  assert.equal(state.merging,true);
  assert.equal(state.entries[0].kind,'conflict');
  const path=join(cwd,'Preview.java');
  writeFileSync(path,takeSide(readFileSync(path,'utf8'),false));
  git('add','Preview.java');git('commit','-qm','keep our width');
  assert.match(git('show','HEAD:Preview.java'),/640/);
  assert.deepEqual((await snapshot(run)).entries,[]);
});

test('graph connects two parents and joins shared ancestry without inventing an edge',()=>{
  const {width,rows}=graphRows([
    {hash:'merge',parents:['one','two']},
    {hash:'one',parents:['base']},
    {hash:'two',parents:['base']},
    {hash:'base',parents:[]}
  ]);
  assert.equal(width,2);
  assert.deepEqual(rows.map(r=>r.column),[0,0,1,0]);
  assert.deepEqual(rows.map(r=>r.targets),[[0,1],[0],[0],[]]);
  assert.deepEqual(rows[2].incoming,['base','two']);
  assert.deepEqual(rows[3].incoming,['base',null]);
});
