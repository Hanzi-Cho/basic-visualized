import test from 'node:test';
import assert from 'node:assert/strict';
import {all,courses,link,resolveLesson} from '../public/catalog.js';
import {trace} from '../public/trace.js';
import {experiment} from '../public/experiments.js';

const added=all.filter(l=>l.variant);
const run=(id,...choices)=>experiment(added.find(l=>l.id===id)).run(...choices);

test('Every scene has a stable, unique URL, including legacy Git links',()=>{
  assert.equal(new Set(all.map(l=>l.id)).size,all.length);
  const urls=new Set();
  for(const c of courses){
    assert.ok(c.lessons.length);
    for(const l of c.lessons){
      for(const i of l.steps.keys()){
        const url=link(l,i), target=resolveLesson(url);
        assert.ok(!urls.has(url),url);
        urls.add(url);
        assert.equal(target.course,c);
        assert.equal(target.lesson,l);
        assert.equal(target.index,i);
      }
    }
  }
  assert.equal(link(all[0]),'#/git/staging/1');
  assert.equal(resolveLesson('#/git/staging/0').index,0);
  assert.equal(resolveLesson('#/gradle/dsl/0').index,0);
  assert.equal(resolveLesson('#/gradle/dsl/9').index,3);
  assert.equal(resolveLesson('#/unknown').course.id,'git');
});

test('Android A01 through A42 are present once with reading prompts',()=>{
  const path=added.filter(l=>l.code);
  const expected=Array.from({length:42},(_,i)=>'A'+String(i+1).padStart(2,'0'));
  assert.deepEqual(path.map(l=>l.code).sort(),expected);
  for(const l of path)assert.ok(l.reading?.[0]&&l.reading[1],l.code);
});

test('A new lesson has three illustrated nodes, a masked prediction and a practice variant',()=>{
  for(const l of added){
    const view=l.steps[0].view;
    assert.equal(l.steps.length,4);
    assert.equal(view.nodes.length,3);
    assert.equal(view.alternate.length,3);
    assert.notDeepEqual(view.values,view.alternate,l.id);
    for(const s of l.steps)assert.ok(s.command&&s.title&&s.body,l.id);
    for(const q of [l.steps[2].question,l.practice]){
      assert.ok(q.prompt&&q.why&&q.options[q.correct],l.id);
      assert.ok(q.options.every(Boolean),l.id);
      assert.equal(new Set(q.options).size,q.options.length,l.id);
    }
    assert.equal(l.steps[2].question.options.length,3,l.id);
    assert.equal(l.steps[2].question.options[l.steps[2].question.correct],l.steps[3].title,l.id);
    assert.equal(l.practice.options.length,2,l.id);
    assert.equal(l.practice.options[l.practice.correct],l.variant.alt,l.id);
    const frame=trace(view,2);
    assert.match(frame,/예측하기/);
    assert.equal((frame.match(/data-inspect/g)||[]).length,3);
    assert.doesNotMatch(frame,/undefined|NaN/,l.id);
  }
});

test('Every combination of experiment inputs renders three outcomes and a rationale',()=>{
  for(const l of added){
    const model=experiment(l);
    const inputs=model.fields.reduce((rows,[,...opts])=>rows.flatMap(row=>opts.map((_,i)=>[...row,i])),[[]]);
    const results=new Set();
    for(const input of inputs){
      const out=model.run(...input);
      assert.equal(out.values.length,3,l.id);
      assert.ok([out.code,out.text,...out.values].every(v=>typeof v==='string'&&v.trim()),l.id);
      assert.doesNotMatch(trace(l.steps[0].view,3,true,out.values),/undefined|NaN/,l.id);
      if(out.timeline)for(const [name,start,length] of out.timeline)assert.ok(name&&start>=0&&length>0,l.id);
      results.add(JSON.stringify(out));
    }
    assert.ok(results.size>1,l.id);
  }
});

test('Gradle DSL, task selection, dependency scope, resources and cache behavior',()=>{
  assert.match(run('gradle-dsl',0,0,0).code,/app\/build.gradle.kts[\s\S]*compileSdk = 35/);
  assert.match(run('gradle-dsl',1,1,1).code,/photo\/build.gradle\n[\s\S]*compileSdk 36/);
  assert.ok(run('gradle-lifecycle',0,0).code.endsWith('구성'));
  assert.ok(run('gradle-lifecycle',1,0).code.endsWith('구성\n생성'));
  assert.ok(run('gradle-lifecycle',0,1).code.endsWith('구성\n생성'));
  assert.equal(run('gradle-dependencies',0,0).values[2],'컴파일 불가');
  assert.equal(run('gradle-dependencies',1,0).values[2],'컴파일 가능');
  assert.equal(run('gradle-variants',1,0,0).values[2],'debug 사용');
  assert.equal(run('gradle-variants',1,0,1).values[2],'fullDebug 사용');
  assert.equal(run('gradle-cache',0,0,0).values[2],'FROM-CACHE');
  assert.equal(run('gradle-cache',1,0,0).values[2],'UP-TO-DATE');
  assert.equal(run('gradle-cache',0,0,1).values[2],'실행');
});

test('Jenkins separates branch skips, failures, masked shell status and post',()=>{
  for(const main of [0,1])for(const fail of [0,1])for(const mask of [0,1]){
    const [,release,post]=run('jenkins-when',main,fail,mask).values;
    assert.equal(release,fail&&!mask?'실패로 생략':main?'실행':'조건 불일치');
    assert.equal(post,'always 실행');
  }
  assert.equal(run('linux-pipes',0,0,0).values[2],'0');
  assert.equal(run('linux-pipes',0,0,1).values[2],'1');
  assert.equal(run('jenkins-parallel',0,0).values[2],'8초');
  assert.equal(run('jenkins-parallel',1,0).values[2],'13초');
});

test('Object identity, policy, cache validation and snapshots respond to inputs',()=>{
  assert.equal(run('oop-identity',0,0).values[0],'목록 640');
  assert.equal(run('oop-identity',1,0).values[0],'목록 320');
  assert.equal(run('patterns-strategy',0,1).values[2],'200px');
  assert.equal(run('patterns-strategy',0,2).values[2],'320px');
  assert.equal(run('network-cache',0,0).values[2],'304');
  assert.equal(run('network-cache',1,0).values[2],'200');
  assert.equal(run('database-isolation',0,1).values[2],'재조회 11');
  assert.equal(run('database-isolation',1,1).values[2],'재조회 10');
});

test('Android time budgets, scopes and zero vs. missing vehicle data',()=>{
  assert.equal(run('android-frame',0,1).values[2],'예산 내');
  assert.equal(run('android-frame',1,1).values[2],'기한 초과');
  assert.equal(run('android-state',0,1).values[2],'42 유지');
  assert.equal(run('android-state',1,1).values[2],'초기화');
  assert.equal(run('coroutines-structured',0,0).values[0],'3초 후 완료');
  assert.equal(run('coroutines-structured',1,0).values[0],'5초 후 완료');
  assert.equal(run('coroutines-subscription',0,0,0).values[2],'등록 중');
  assert.equal(run('coroutines-subscription',1,0,0).values[2],'해제');
  assert.equal(run('aaos-property',0,0).values[2],'0 km/h');
  assert.equal(run('aaos-property',0,1).values[2],'수신 대기');
  assert.equal(run('aaos-property',1,0).values[2],'36 km/h');
  assert.deepEqual(run('aaos-speed',1,0,1).values,['10 m/s','구독 중단','최근 36']);
  assert.deepEqual(run('aaos-speed',1,0,0).values,['10 m/s','구독 중단','수신 대기']);
});
