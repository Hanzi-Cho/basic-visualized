// Deterministic teaching models. Inputs are finite choices, never executed as shell commands.
const outcome=(values,text,code,timeline)=>({values,text,code,timeline});
const experiments={
 'gradle-dependencies':{
  title:'앱에서 codec 클래스를 쓸 수 있을까요?',
  fields:[['photo → codec','implementation','api'],['app → codec','직접 선언 없음','implementation']],
  run(api,direct){
   const scope=api?'api':'implementation', visible=api||direct;
   return outcome([direct?'직접 의존':'photo만',scope,visible?'컴파일 가능':'컴파일 불가'],
     direct?'앱이 codec을 직접 선언했으므로 photo의 공개 범위와 무관해요.':api?'photo가 codec을 소비자에게 공개해요.':'모듈 내부 의존성이라 앱의 컴파일 경로에 없어요. 다른 경로는 없는 예시예요.',
     '// app\nimplementation(project(":photo"))'+(direct?'\nimplementation(libs.codec)':'')+'\n// photo\n'+scope+'(libs.codec)');
  }
 },
 'gradle-cache':{
  title:'태스크가 실행될까요?',
  fields:[['현재 입력과 일치하는 로컬 출력 및 이력','없음','있음'],['캐시 키','일치','없음'],['빌드 캐시','켜기','끄기']],
  run(local,miss,off){
   const use=!local&&!miss&&!off, result=local?'UP-TO-DATE':use?'FROM-CACHE':'실행';
   return outcome([local?'기존 출력':'출력 없음',off?'캐시 끔':miss?'키 없음':'키 일치',result],
    '입력과 출력이 선언된 캐시 가능한 작업이에요. '+(local?'로컬 결과가 유효해요.':use?'일치하는 결과를 캐시에서 복원해요.':'사용할 결과가 없어 작업을 실행해요.'),
    './gradlew :app:compileDebugKotlin --'+(off?'no-':'')+'build-cache\n> Task :app:compileDebugKotlin'+(local||use?' '+result:''));
  }
 },
 'jenkins-parallel':{
  title:'두 검사의 합류 시간',
  fields:[['비어 있는 실행 슬롯','2개','1개'],['Lint 소요 시간','5초','10초']],
  run(one,slow){
   const b=slow?10:5, end=one?8+b:Math.max(8,b);
   return outcome(['Unit 8초',one?'순차 할당':'병렬 할당',end+'초'],
    one?'Unit이 먼저 슬롯을 얻은 경우예요. 반환한 뒤 Lint를 시작해요.':'두 검사가 각각 슬롯을 확보했어요. 준비 비용은 제외해요.',
    'Unit + Lint → '+end+'초',[['Unit',0,8],['Lint',one?8:0,b]]);
  }
 },
 'system-binder':{
  title:'화면이 응답을 기다릴까요?',
  fields:[['동기 호출 위치','메인 스레드','작업 스레드'],['구현 위치','원격','같은 프로세스']],
  run(background,local){
   return outcome([background?'작업 스레드':'메인 스레드',local?'직접 호출':'IPC','640 반환'],
     (local?'로컬 구현을 직접 얻어서 호출해요.':'프로세스 경계를 넘어 결과를 기다려요.')+(background?' 메인이 작업 완료를 따로 기다리지 않으면 다른 이벤트를 처리할 수 있어요.':' 메인 스레드는 호출이 끝날 때까지 다음 이벤트를 처리하지 못해요.'),
     local?'호출자 → 로컬 구현 → 640':'Proxy → Binder → Stub\nProxy ← Binder ← 640');
  }
 },
 'android-lifecycle':{
  title:'이전 화면과 연결이 남아 있을까요?',
  fields:[['화면 전환','기본 설정에서 회전','홈 이동 후 복귀'],['비동기 응답 대상','이전 View','현재 View']],
  run(home,current){
   const live=home||current;
   return outcome(['View A',home?'중지 → 재개':'재생성',live?(home?'A에 표시':'B에 표시'):'연결 끊김'],
    home?'Activity와 View가 살아 있는 채로 복귀한 상황이에요.':current?'새 화면의 View에 결과를 그려요.':'파괴된 인스턴스의 View에 써도 현재 화면에는 표시되지 않아요.',
    home?'A.onStop()\nA.onRestart() → A.onStart() → A.onResume()':'A.onDestroy()\nB.onCreate() → B.onStart() → B.onResume()');
  }
 },
 'android-frame':{
  title:'한 프레임에 들어갈까요?',
  fields:[['주사율','60Hz','120Hz'],['메인 작업','5ms','12ms','30ms']],
  run(fast,i){
   const hz=fast?120:60,period=1000/hz,work=[5,12,30][i],late=work>period;
   return outcome([hz+'Hz',work+'ms',late?'기한 초과':'예산 내'],
    late?'메인 작업만으로 다음 갱신 시점을 넘었어요.':'남은 시간 안에 렌더링과 합성도 끝나야 해요. 실제 표시를 보장하지는 않아요.',
    '1000 / '+hz+' ≈ '+period.toFixed(1)+'ms\n남은 시간 '+(period-work).toFixed(1)+'ms',
    [['갱신 주기',0,period],['메인 작업',0,work]]);
  }
 },
 'cases-preview':{
  title:'커밋과 CI 입력 비교',
  fields:[['add 시점','320px 저장 후','640px 저장 후'],['CI 변형','demoDebug','fullRelease']],
  run(latest,prod){
   const n=latest?640:320;
   return outcome(['640px',n+'px',latest?'검사 통과':'검사 실패'],
    '이 검사는 두 변형 모두 640px를 기대해요. '+(!latest?'다시 add하지 않아 커밋에 320px가 남았어요.':prod?'너비는 같지만 다른 리소스가 선택될 수 있어요.':'커밋과 변형 모두 일치해요.'),
    'git show HEAD:Preview.java → '+n+'\n./gradlew :app:test'+(prod?'FullRelease':'DemoDebug')+'UnitTest');
  }
 },
 'gradle-dsl':{
  title:'같은 설정을 두 DSL로 읽기',
  fields:[['스크립트','Kotlin','Groovy'],['모듈','app','photo'],['컴파일 SDK','35','36']],
  run(g,m,s){
    const name=m?'photo':'app',ext=g?'gradle':'gradle.kts',n=s+35;
    return outcome([':'+name,name+'/build','API '+n],
      '현재 '+name+' 모듈에만 적용해요. '+(g?'Groovy는 클로저로 설정을 묶어요.':'Kotlin은 수신 객체가 있는 람다로 설정해요.'),
      '// '+name+'/build.'+ext+'\nplugins {\n  id'+(g?' ':'(')+'"com.android.'+(m?'library':'application')+'"'+(g?'':')')+'\n}\nandroid {\n  compileSdk '+(g?'':'= ')+n+'\n}');
  }
 },
 'gradle-lifecycle':{
  title:'어떤 문장이 출력될까요?',
  fields:[['요청 태스크','help','preview'],['두 번째 출력 위치','doLast','스크립트 최상위']],
  run(p,top){
    const task=p?'preview':'help';
    return outcome([task,top?'두 줄':'구성',p?'preview 실행':'help 실행'],
      top?'두 출력 모두 구성 단계에서 실행돼요.':p?'preview를 선택해서 doLast도 실행해요.':'help만 요청했으므로 preview의 동작은 실행되지 않아요.',
      'println("구성")\n'+(top?'println("생성")\ntasks.register("preview")':'tasks.register("preview") {\n  doLast { println("생성") }\n}')+'\n\n$ ./gradlew '+task+' --no-configuration-cache\n구성'+(p||top?'\n생성':''));
  }
 },
 'gradle-variants':{
  title:'어떤 리소스가 선택될까요?',
  fields:[['제품 종류','demo','full'],['빌드 유형','debug','release'],['변형 전용 문자열','없음','있음']],
  run(f,b,v){
    const flavor=f?'full':'demo',type=b?'Release':'Debug',name=flavor+type,src=v?name:b?flavor:'debug';
    return outcome([flavor,type,src+' 사용'],'이 예제에는 main, demo, full, debug 리소스가 있어요. '+(v?'변형 전용이 가장 먼저 선택돼요.':b?'release 전용이 없어서 제품 종류를 따라가요.':'debug가 제품 종류보다 우선해요.'),
      './gradlew :app:assemble'+(f?'Full':'Demo')+type+'\n→ src/'+src+'/res/values/strings.xml');
  }
 },
 'jenkins-when':{
  title:'파이프라인 예상 흐름',
  fields:[['브랜치','feature','main'],['검사 종료 코드','0 · 성공','1 · 실패'],['실패 처리','그대로','|| true']],
  run(main,fail,ignore){
    const stopped=fail&&!ignore,release=stopped?'실패로 생략':main?'실행':'조건 불일치';
    return outcome([main?'main':'feature',release,'always 실행'],
       (fail&&ignore?'true가 검사 실패를 가렸어요. ':'')+(stopped?'검사가 실패해 Release를 건너뛰어요.':main?'main 조건을 만족해 후보를 만들어요.':'검사는 성공했지만 main 조건을 만족하지 않아요.'),
       "pipeline {\n  agent any\n  stages {\n    stage('Test') {\n      steps { sh './check"+(ignore?" || true":"")+"' }\n    }\n    stage('Release') {\n      when { branch 'main' }\n      steps { echo '후보 생성' }\n    }\n  }\n  post { always { echo '기록' } }\n}");
  }
 },
 'jenkins-failure':{
   title:'실패가 어디서 사라졌을까요?',
   fields:[['검사 결과','실패','성공'],['셸 처리','그대로','|| true']],
   run(ok,mask){const stop=!ok&&!mask;
    return outcome([ok?'성공':'실패',stop?'1':'0',stop?'생략':'실행'],!ok&&mask?'실패했지만 셸은 성공으로 종료됐어요.':stop?'기본 sh가 실패해 다음 단계를 생략해요.':'검사가 통과해 다음 단계로 진행해요.',"sh './check-preview.sh"+(mask?" || true":"")+"'");
   }
 },
 'patterns-strategy':{
  title:'직접 크기 정책 고르기',
  fields:[['원본 너비','200px','800px'],['정책','원본 유지','상한 축소','폭 고정']],
  run(big,policy){const n=big?800:200,r=[n,Math.min(n,320),320][policy];
   return outcome([n+'px',['원본','상한','고정'][policy],r+'px'],r>n?'원본을 확대했어요.':r===n?'원본과 결과가 같아요. 다른 입력으로도 비교하세요.':'목표 폭까지 줄였어요.', ['w','minOf(w, 320)','320'][policy]+' → '+r);
  }
 },
 'oop-identity':{
  title:'객체는 몇 개일까요?',
  fields:[['상세 화면의 설정','공유','복사'],['상세 화면에서 변경','640px','200px']],
  run(copy,x){const w=x?200:640;
   return outcome(['목록 '+(copy?320:w),copy?'두 객체':'한 객체','상세 '+w],copy?'별도 객체의 정수 값만 바뀌었어요.':'두 변수가 같은 객체를 가리켜 둘 다 바뀌었어요.','val detail = list'+(copy?'.copy()':'')+'\ndetail.width = '+w);
  }
 },
 'linux-pipes':{
  title:'Bash 종료 코드 실험',
  fields:[['첫 번째 명령','실패','성공'],['마지막 명령','성공','실패'],['pipefail','끄기','켜기']],
  run(a,b,p){const fail=b||(!a&&p);
   return outcome([a?'true':'false',b?'false':'true',fail?'1':'0'],p?'가장 오른쪽의 실패가 있으면 그 코드를 사용해요.':'마지막 명령의 상태만 반환해요.', 'set '+(p?'-':'+')+'o pipefail\n'+(a?'true':'false')+' | '+(b?'false':'true')+'\necho $?');
  }
 },
 'database-isolation':{
  title:'두 번째 조회 결과는?',
  fields:[['격리 수준','Read Committed','Repeatable Read'],['B의 변경','미커밋','커밋']],
  run(rr,committed){const x=!rr&&committed?11:10;
   return outcome(['첫 조회 10',committed?'11 확정':'11 미확정','재조회 '+x],rr?'A는 처음 연 스냅샷을 유지해요.':committed?'B가 커밋한 값이 새 문장에서 보여요.':'미커밋 값은 보이지 않아요.','A: SELECT n → 10\nB: UPDATE n = 11'+(committed?' → COMMIT':'')+'\nA: SELECT n → '+x);
  }
 },
 'network-cache':{
  title:'캐시 재검증',
  fields:[['저장된 표현','v1','없음'],['서버의 현재 표현','v1','v2']],
  run(empty,newer){const hit=!empty&&!newer;
   return outcome(['GET',empty?'없음':'v1',hit?'304':'200'],hit?'검증자가 일치해 저장한 표현을 재사용해요.':'서버에서 표현의 본문을 전송해요.',(empty?'GET /cat':'If-None-Match: "v1"')+'\n→ '+(hit?'304 Not Modified':'200 OK · '+(newer?'v2':'v1')));
  }
 },
 'concurrency-race':{
  title:'두 작업의 순서',
  fields:[['실행 방식','동시 읽기','순차 실행','원자적 증가']],
  run(i){return outcome(['증가 1회','최종 '+(i?2:1),'증가 1회'],i?'각 증가가 이전 결과를 반영해요.':'두 작업이 모두 0을 읽었어요.',['A 읽기 0 → B 읽기 0\nA 쓰기 1 → B 쓰기 1','A: 0 → 1\nB: 1 → 2','incrementAndGet() → 1\nincrementAndGet() → 2'][i]);}
 },
 'android-state':{
  title:'사진 ID가 유지될까요?',
  fields:[['상황','화면 회전','프로세스 복원'],['보관 위치','remember','ViewModel','SavedStateHandle']],
  run(proc,store){const ok=store===2||!proc&&store===1;
   return outcome(['ID 42',proc?'새 인스턴스':'같은 인스턴스',ok?'42 유지':'초기화'],proc?'상태를 저장한 태스크의 시스템 복원 상황이에요.':'기본 구성 변경으로 Activity를 새로 만들었어요.', ['remember { … }','viewModel.id','savedStateHandle["id"]'][store]+' → '+(ok?'42':'null'));}
 },
 'coroutines-structured':{
  title:'두 요청의 합류 시점',
  fields:[['실행 순서','둘 다 시작','하나씩 대기'],['사진 응답','3초','8초']],
   run(seq,slow){const a=slow?8:3,sec=seq?a+2:a;
    return outcome([sec+'초 후 완료',a+'초','2초'],seq?'먼저 await해서 대기 시간이 합쳐져요.':'두 독립적인 요청의 대기가 겹쳐요.',
    seq?'async { photo() }.await()\nasync { meta() }.await()':'val a = async { photo() }\nval b = async { meta() }\na.await(); b.await()',
    [['사진',0,a],['메타',seq?a:0,2]]);
   }
 },
 'aaos-property':{
  title:'속도와 수신 상태',
  fields:[['속도','0 m/s','10 m/s','20 m/s'],['상태','사용 가능','사용 불가','권한 없음']],
  run(i,s){const v=i*10;return outcome(['전역 속성',s===2?'구독 불가':s?'UNAVAILABLE':v+' m/s',s===2?'권한 필요':s?'수신 대기':v*3.6+' km/h'],s?'유효한 측정값이 없으므로 0으로 표시하지 않아요.':'전진 속도에 3.6을 곱해요.',s?'표시 보류':v+' × 3.6 = '+v*3.6);}
 },
 'aaos-speed':{
  title:'화면이 돌아오기 직전',
  fields:[['화면 이탈','2초','6초'],['중단 유예','5초','없음'],['캐시','초기화','보존']],
  run(long,noWait,keep){
    const live=!noWait&&!long,stored=live||keep;
    return outcome(['10 m/s',live?'구독 유지':'구독 중단',stored?'최근 36':'수신 대기'],(live?'콜백 1개가 계속 살아 있어요.':'상위 수집이 끝나 콜백은 0개예요.')+(stored?' 저장값이 있어도 새 신호인지 확인하세요.':' 초기 상태로 돌아갔어요.'),
      'WhileSubscribed(\n  stopTimeoutMillis = '+(noWait?0:5000)+',\n  replayExpirationMillis = '+(keep?'Long.MAX_VALUE':'0')+'\n)\n복귀 후 누적 등록 '+(live?1:2)+'회');
  }
 }
};
experiments['coroutines-subscription']={
 ...experiments['aaos-speed'],
 run(...xs){const x=experiments['aaos-speed'].run(...xs);
   x.values=['수집자 0명',xs[0]?'6초 경과':'2초 경과',x.values[1]==='구독 유지'?'등록 중':'해제'];
   return x;}
};
export function experiment(l){
 if(experiments[l.id])return experiments[l.id];
 const {values,alternate}=l.steps[0].view;
 return {
   title:'조건을 바꿔 비교하기',generic:true,
   fields:[['시나리오','기본 상황','조건 변경']],
   run(i){return i?outcome(alternate,l.variant.reason,l.variant.alt):
     outcome(values,l.steps[3].body,l.steps[3].command);}
 };
}
