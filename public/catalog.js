import { lessons as git } from './course.js';
import { reading } from './reading.js';
import gradle from './lessons/gradle.js';
import testing from './lessons/testing.js';
import jenkins from './lessons/jenkins.js';
import oop from './lessons/oop.js';
import patterns from './lessons/patterns.js';
import linux from './lessons/linux.js';
import network from './lessons/network.js';
import database from './lessons/database.js';
import concurrency from './lessons/concurrency.js';
import system from './lessons/system.js';
import aosp from './lessons/aosp.js';
import android from './lessons/android.js';
import coroutines from './lessons/coroutines.js';
import aaos from './lessons/aaos.js';
import cases from './lessons/cases.js';

// Each case has a three-stop trace and an alternate run used in practice.
// First line = slug + title. Then labels, two steps, prompt, outcome and variation.
// ~ denotes a line break in snippets. ｜ denotes a literal shell pipe.
const decode = v => v.replaceAll('~','\n').replaceAll('｜','|');
const firstSpace = v => [v.slice(0,v.indexOf(' ')),v.slice(v.indexOf(' ')+1)];
function quiz(prompt, answer, decoys, why, seed){
  const options=[...decoys];
  const correct=seed% (decoys.length+1);
  options.splice(correct,0,answer);
  return {prompt,options,correct,why};
}
function parseCase(text, group, i, start) {
  const [heading,...rows]=text.split('\n');
  const [slug,name]=firstSpace(heading);
  const [parts,a,b,prediction,result,variant]=rows.map(line=>line.split('|').map(decode));
  const nodes=parts.map(firstSpace);
  const [prompt,...wrong]=prediction;
  const [value,correct,why,output]=result;
  const [whatIf,first,second,last,alt,foil,reason]=variant;
  const seed = [...slug].reduce((sum,c)=>sum+c.charCodeAt(0),i);
  const id=group+'-'+slug;
  const code=start?'A'+String(start+i).padStart(2,'0'):'';
  const view={nodes,values:[a[0],b[0],value],alternate:[first,second,last]};
  const step=(label,title,body,command,question)=>({label,title,body,command,output:'',view,question});
  return {id,group,slug,code,name,intro:prompt,reading:reading[code],
    steps:[
      step('시작',nodes[0][1]+' · '+a[0],a[1],a[2]),
      step('동작',nodes[1][1]+' · '+b[0],b[1],b[2]),
      step('결과 예측','다음 결과를 예측해 보세요',b[1],b[2],quiz(prompt,correct,wrong,why,seed)),
      step('결과 확인',correct,why,output)
    ],
    practice:quiz(whatIf,alt,[foil],reason,seed),
    variant:{whatIf,alt,reason}
  };
}

const subjects=[
 ['git','Git 기초','git','https://git-scm.com/docs',git],
 ['gradle','Gradle · DSL','gear','https://developer.android.com/build',gradle,13],
 ['jenkins','Jenkins','server','https://www.jenkins.io/doc/book/pipeline/syntax/',jenkins],
 ['testing','테스트와 빌드','test','https://developer.android.com/training/testing/fundamentals',testing],
 ['oop','객체지향','box','https://dev.java/learn/oop/',oop],
 ['patterns','디자인 패턴','branch','https://refactoring.guru/design-patterns/catalog',patterns],
 ['linux','Linux · 셸','terminal','https://www.gnu.org/software/bash/manual/bash.html',linux],
 ['network','네트워크','cloud','https://developer.mozilla.org/en-US/docs/Web/HTTP',network],
 ['database','데이터베이스','db','https://www.postgresql.org/docs/current/tutorial.html',database],
 ['concurrency','동시성','switch','https://kotlinlang.org/docs/shared-mutable-state-and-concurrency.html',concurrency],
 ['system','Android 시스템','chip','https://source.android.com/docs/core/architecture',system,1],
 ['aosp','AOSP 빌드','folder','https://source.android.com/docs/setup/build',aosp,8],
 ['android','Android 앱','phone','https://developer.android.com/topic/architecture',android,20],
 ['coroutines','Kotlin 코루틴','clock','https://kotlinlang.org/docs/coroutines-guide.html',coroutines,28],
 ['aaos','AAOS','car','https://source.android.com/docs/automotive/vhal',aaos,36],
 ['cases','종합 실습','test','https://developer.android.com/build/build-variants',cases]
];
export const courses = subjects.map(([id,title,icon,source,data,start])=>({
 id,title,icon,source,
 lessons:id==='git'?data.map(l=>({...l,slug:l.id,group:id})):
   data.trim().split(/\n\s*\n/).map((text,i)=>parseCase(text,id,i,start))
}));
export const all=courses.flatMap(c=>c.lessons);
const references={
 'gradle-dsl':'https://developer.android.com/build/migrate-to-kotlin-dsl',
 'gradle-lifecycle':'https://docs.gradle.org/current/userguide/build_lifecycle.html',
 'gradle-variants':'https://developer.android.com/build/build-variants',
 'gradle-cache':'https://docs.gradle.org/current/userguide/build_cache.html',
 'jenkins-shell':'https://www.jenkins.io/doc/book/pipeline/jenkinsfile/',
 'jenkins-failure':'https://www.jenkins.io/doc/pipeline/steps/workflow-durable-task-step/',
 'coroutines-flow':'https://kotlinlang.org/docs/flow.html',
 'coroutines-structured':'https://kotlinlang.org/docs/composing-suspending-functions.html',
 'database-isolation':'https://www.postgresql.org/docs/current/transaction-iso.html',
 'android-state':'https://developer.android.com/topic/libraries/architecture/saving-states',
 'aaos-auto':'https://developer.android.com/training/cars'
};
export const referenceFor=l=>references[l.id]||courseFor(l.group).source;
export const courseFor=id=>courses.find(c=>c.id===id)||courses[0];
export const link=(l,i=0)=>'#/'+l.group+'/'+l.slug+'/'+(i+1);
export function resolveLesson(hash) {
 const [,group,slug,stage]=hash.split('/');
 const course=courseFor(group);
 const lesson=course.lessons.find(l=>l.slug===slug)||course.lessons[0];
 const index=Math.max(0,Math.min(lesson.steps.length-1,parseInt(stage,10)-1||0));
 return {course,lesson,index};
}
