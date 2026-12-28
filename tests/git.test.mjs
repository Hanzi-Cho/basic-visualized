import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { status, transition } from '../public/lab.js';
import { lessons } from '../public/course.js';
import { graph, snapshot } from '../public/art.js';

test('every lesson has a routable scene, prediction and a separate practice question', () => {
  assert.equal(new Set(lessons.map(l=>l.id)).size, lessons.length);
  for (const lesson of lessons) {
    const quizzes = lesson.steps.filter(s=>s.question);
    assert.equal(quizzes.length,1);
    for (const q of [quizzes[0].question, lesson.practice]) {
      assert.ok(q.options[q.correct] && q.why);
      assert.equal(new Set(q.options).size, q.options.length);
    }
    for (const step of lesson.steps) {
      const html = Array.isArray(step.view) ? snapshot(step.view,step) : graph(step.view);
      assert.doesNotMatch(html,/NaN|undefined/);
    }
  }
});

test('prediction and recovery match git status, index, HEAD and both diffs', t => {
  const cwd = mkdtempSync(join(tmpdir(),'basic-git-'));
  t.after(()=>rmSync(cwd,{recursive:true,force:true}));
  const file = 'Preview.java';
  const git = (...args) => execFileSync('git',args,{
    cwd,encoding:'utf8',env:{...process.env,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:join(cwd,'emptyconfig')}
  }).trimEnd();
  const write = n => writeFileSync(join(cwd,file),String(n)+'\n');
  git('init','-q','--template=','-b','main');
  git('config','user.name','Learner');
  git('config','user.email','test@example.invalid');
  write(160);git('add',file);git('commit','-qm','initial');
  let values=[160,160,160];
  const observed=[];
  for(const action of [320,'add',640,'commit','add','commit',320,'add',640,'unstage']){
    if(typeof action==='number')write(action);
    if(action==='commit')git('commit','-qm','test');
    if(action==='add')git('add',file);
    if(action==='unstage')git('restore','--staged',file);
    values=transition(values,action);
    observed.push(values);
    assert.equal(git('status','--short'),status(values));
    assert.equal(Number(git('show',':'+file)),values[1]);
    assert.equal(Number(git('show','HEAD:'+file)),values[2]);
    assert.equal(Boolean(git('diff')),values[0]!==values[1]);
    assert.equal(Boolean(git('diff','--staged')),values[1]!==values[2]);
  }
  assert.deepEqual(lessons[0].steps.map(s=>s.view),[0,1,2,2,3,5].map(i=>observed[i]));
  assert.deepEqual(observed.at(-1),[640,640,640]);
});
