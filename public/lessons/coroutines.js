export default `
looper 메인 큐와 Looper
phone 터치|queue MessageQueue|cpu 메인 스레드
입력 도착|메인 Looper가 메시지 큐에서 실행할 작업을 꺼내요. Handler로 그 큐에 작업을 보낼 수 있어요.|handler.post { updateUi() }
작업 대기|앞에서 꺼낸 작업이 이미 메인 스레드에서 블로킹 I/O를 기다리고 있어요.|readBlocking()
CPU 사용률이 낮아도 화면이 멎을 수 있나요?|CPU가 바빠야만 가능|메시지가 자동으로 새 스레드 생성
대기 중|네|메인 스레드가 반환하지 않으면 다음 입력 처리가 밀려요. 응답 지연이 심하면 ANR로 이어질 수 있어요.|입력 → 대기 → 처리
블로킹 읽기를 별도 작업 스레드로 넘기고 메인은 기다리지 않으면?|터치|처리 가능|UI 갱신|다음 메시지 처리 가능|항상 똑같이 정지|메인 스레드가 작업 결과를 동기적으로 기다리지 않아야 해요.

suspend suspend와 스레드
cpu Main|clock 대기|phone UI
작업 A|코루틴은 실행을 중단했다가 나중에 남은 부분을 이어갈 수 있어요. continuation은 재개할 위치와 상태를 이어 줘요.|suspend fun load() { delay(1000) }
delay|양의 시간 동안 delay로 일시 중단했어요. 스레드는 다른 작업을 맡을 수 있어요.|A → 일시 중단
같은 메인 스레드에 예약된 B는 대기 중 실행될 수 있을까요?|반드시 1초 뒤|다른 CPU가 필수
B 실행 가능|네|코루틴 A가 일시 중단됐어도 스레드를 점유하지 않아요. suspend 선언 자체는 새 스레드를 만들지 않아요.|A 시작 → B → A 재개
같은 위치에 Thread.sleep(1000)을 쓰면?|작업 A|스레드 점유|B 대기|B가 밀림|B 즉시 실행|sleep은 현재 스레드를 막기 때문에 그 스레드의 다른 작업도 기다려요.

dispatcher Dispatcher와 실행 문맥
phone Main|switch withContext|cpu 작업 실행
화면 요청|CoroutineContext에는 Job, 디스패처 등의 요소가 있어요. UI에서 호출해도 안전한 함수를 만들려고 해요.|viewModelScope.launch { load() }
블로킹 읽기|라이브러리가 제공하는 블로킹 파일 읽기예요. 함수 내부에서 적절한 디스패처로 옮겨요.|withContext(io) { readFile() }
이 작업의 기본 후보는?|Dispatchers.Main|메인에서 직접 sleep
IO|Dispatchers.IO|블로킹 I/O를 호출자가 직접 처리할 필요가 없게 만들어요. 디스패처를 바꾼다고 항상 다른 물리 스레드로 이동한다는 뜻은 아니에요.|결과 → 원래 문맥
작업이 오래 걸리는 순수 픽셀 계산이라면?|이미지 요청|CPU 계산|Default|Dispatchers.Default|Main에서 반복|CPU 중심 계산은 Default가 일반적인 출발점이에요. 테스트에선 디스패처를 주입할 수 있어요.

structured 구조화된 동시성
branch 부모 Job|clock 사진 요청|clock 메타 요청
coroutineScope|서로 독립적인 두 비동기 요청이 각각 3초와 2초 걸려요. 자식들이 같은 부모 스코프에 속해요.|val photo = async { photo() }~val meta = async { meta() }
둘 다 시작|두 요청을 시작한 뒤 결과를 await해요. 대기 시간이 겹치고 실행 비용은 무시해요.|photo.await()~meta.await()
두 결과를 모두 얻는 시간은?|2초|5초
약 3초|약 3초|더 긴 요청이 끝날 때 둘 다 완료돼요. async는 결과를 기다릴 Deferred를, launch는 완료와 취소를 관리하는 Job을 반환해요.|부모 완료 ← 자식 완료
첫 async 결과를 기다린 뒤 두 번째 요청을 시작하면?|순차 실행|3초 대기|2초 추가|약 5초|약 3초|첫 번째 await가 끝날 때까지 두 번째 요청이 시작되지 않아요.

cancel 취소와 예외 전파
branch 부모|cpu 작업 A|cpu 작업 B
일반 스코프|일반 coroutineScope 아래 두 자식이 실행 중이에요. A에서 취소 예외가 아닌 처리되지 않은 예외가 발생했어요.|coroutineScope { … }
예외 발생|부모 스코프가 실패하면서 아직 진행 중인 다른 자식에도 취소가 전달돼요.|throw IllegalStateException()
협력적으로 실행 중인 B에는 어떤 일이 생길까요?|실패를 절대 모름|자동 재시작
취소 요청|취소를 전달받음|취소는 협력적이에요. CPU 루프에서는 ensureActive로 확인하고 finally에서 자원을 정리해요. CancellationException을 무심코 삼키지 않도록 해요.|ensureActive()
supervisorScope의 독립된 launch 자식 하나가 실패하고 예외 처리기를 둔다면?|감독 스코프|A 실패|B 계속 가능|형제 자동 취소 안 됨|항상 전체 취소|감독 범위에서 자식 실패는 다른 자식을 자동 취소하지 않아요. 부모 자체의 취소는 자식에게 전달돼요.

flow Flow와 최신 검색
phone 검색어|branch 변환|cloud 요청
cat|일반적인 cold flow는 수집할 때 생산을 시작해요. map은 값을 변환하고 combine은 각 흐름의 최근 값들을 조합해요.|query.flatMapLatest { search(it) }
cats 입력|cat 검색 흐름이 끝나기 전에 새 검색어가 도착했어요. 이전 검색은 협력적으로 취소할 수 있다고 가정해요.|cat → cats
flatMapLatest는 어떤 검색을 남길까요?|cat만|모든 검색을 끝까지 유지
cats|새 검색 cats|이전 내부 흐름을 취소하고 새 흐름으로 전환해요. buffer는 생산과 소비를 분리하는 도구라서 요청 취소와 역할이 달라요.|cancel(cat) → search(cats)
공유하지 않은 cold flow를 두 화면에서 각각 수집하면?|수집자 2명|독립 실행|생산 2회|두 번 시작|항상 한 번|stateIn이나 shareIn으로 같은 상위 실행을 공유할 수 있어요. StateFlow는 현재값이 있고 SharedFlow는 재전달 개수를 설정할 수 있어요.

subscription 구독의 수명
phone 수집자|clock 중단 유예|chip 콜백
1명 → 0명|유일한 화면이 STARTED 아래로 내려가 수집을 멈췄어요. ViewModel은 살아 있고 callbackFlow를 stateIn으로 공유하고 있어요.|collectAsStateWithLifecycle()
5초 대기|구독자가 없어진 뒤 5초 후에 상위 흐름을 중단해요. 화면이 2초 뒤 돌아왔어요.|SharingStarted.WhileSubscribed(5000)
복귀 직전에 콜백이 몇 개 남을까요?|0개|2개
1개|1개|중단 시점 전에 구독자가 돌아와 같은 등록을 유지해요. 상위 수집이 끝나면 awaitClose에서 외부 콜백을 해제해요.|awaitClose { removeListener() }
같은 조건에서 6초 뒤 돌아오면 복귀 직전 등록은?|0명|5초 경과|해제됨|0개|1개|중단 유예를 지났어요. 복귀하면 다시 등록해요. 저장된 최근 값의 수명은 별도 정책이에요.

test 코루틴의 가상 시간 테스트
test runTest|clock 가상 시계|chip 등록 횟수
등록 1회|테스트 스케줄러를 공유하는 디스패처와 가짜 공급자를 사용해요. 등록, 해제, 현재 활성 개수를 따로 기록해요.|runTest { … }
6초 이동|수집을 취소하고 중단 타이머가 예약되게 한 뒤 가상 시간을 전진시켜요. 다시 수집하고 대기 중인 작업도 실행해요.|runCurrent()~advanceTimeBy(6000)~runCurrent()
처음 1회, 해제 1회, 재등록 1회라면 현재 활성 수는?|2개|0개
1개 활성|1개|누적 등록은 2회여도 해제 1회를 빼면 현재 하나예요. 마지막 상태값만 확인해서는 중복 구독을 찾기 어려워요.|assertEquals(1, active)
해제를 빼먹고 다시 등록했다면?|등록 2회|해제 0회|활성 2개|2개|1개|가짜 공급자의 등록과 해제 카운터로 누수를 찾을 수 있어요. 테스트 스케줄러 밖에서 실행되는 실제 작업은 가상 시간의 통제를 받지 않아요.
`;
