// 핵심 용어와 그림을 가리고 말해 볼 질문
export const reading = {
  "A01": [
    "AOSP는 Android의 공개 소스 기반이다. 앱·프레임워크·시스템 서비스·HAL·커널은 책임이 다르다.",
    "앱 개발자와 기기 제조사가 각각 구현하는 부분은 어디일까?"
  ],
  "A02": [
    "프로세스, 스레드, UID, 가상 메모리, 사용자·커널 공간, 시스템 호출, 파일 디스크립터",
    "메모리 주소나 핸들 숫자만 다른 프로세스에 넘기면 충분할까?"
  ],
  "A03": [
    "하드웨어 추상화 계층은 장치별 구현을 공통 인터페이스 뒤에 둔다. 드라이버는 커널에서 장치를 다룬다.",
    "센서 칩이 달라지면 앱까지 고쳐야 하는 조건은 무엇일까?"
  ],
  "A04": [
    "Binder는 프로세스 간 호출을 전달한다. AIDL은 호출할 메서드와 데이터의 계약을 정의한다.",
    "앱의 한 줄이 왜 다른 프로세스의 지연에 영향을 받을까?"
  ],
  "A05": [
    "프레임워크와 공급업체 구현의 경계, Stable AIDL, 기존 HIDL, 기기 매니페스트와 호환성 매트릭스",
    "앱의 AndroidManifest.xml과 VINTF 매니페스트는 각각 무엇을 선언할까?"
  ],
  "A06": [
    "부트로더·커널·init, Zygote, system_server, ART, 앱 프로세스",
    "두 번째 Activity가 열릴 때마다 Zygote가 새 프로세스를 만들까?"
  ],
  "A07": [
    "Context, 시스템 서비스 조회, Manager, 호출자 UID, 앱 권한과 SELinux 정책, JNI",
    "네이티브 코드로 넘어간 사실만으로 프로세스가 바뀌었다고 볼 수 있을까?"
  ],
  "A08": [
    "Repo와 Git, 여러 저장소의 리비전을 묶는 manifest, frameworks/base, hardware/interfaces, packages, device, vendor",
    "플랫폼 전체 버전을 설명할 때 왜 한 저장소의 커밋만으로 부족할까?"
  ],
  "A09": [
    "셸 환경 설정, 제품·릴리스 구성·빌드 변형, user·userdebug·eng",
    "같은 소스라도 제품을 바꾸면 결과가 왜 달라질까?"
  ],
  "A10": [
    "Android.bp에 모듈과 의존성을 선언하고 Soong이 빌드 규칙을 만든다. Ninja가 작업을 실행한다. 기존 Android.mk도 읽는다.",
    "모듈을 선언하는 일과 제품에 포함하는 일은 어떻게 다를까?"
  ],
  "A11": [
    "boot, system, system_ext, product, vendor, 모듈 설치 위치와 제품 패키지 구성",
    "모듈은 빌드됐는데 기기의 동작이 그대로라면 무엇을 확인할까?"
  ],
  "A12": [
    "빌드 타깃, 설치 패키지와 버전, 프로세스, logcat, dumpsys, Perfetto",
    "코드 누락, 프로세스 미시작, 호출 지연을 각각 어떤 관찰로 구분할까?"
  ],
  "A13": [
    "Wrapper는 프로젝트가 사용할 Gradle 배포판을 정한다. Gradle은 빌드를 조율하고 Android Gradle Plugin(AGP)은 Android용 설정과 작업을 제공한다.",
    "Wrapper 버전과 compileSdk는 각각 어디에 영향을 줄까?"
  ],
  "A14": [
    "DSL은 특정 분야의 작업을 표현하는 언어다. Kotlin DSL의 수신 객체와 람다, Groovy DSL의 클로저를 비교한다.",
    "android { }는 어디서 제공되고 어느 모듈을 설정할까?"
  ],
  "A15": [
    "초기화 → 구성 → 실행, 태스크 그래프, 지연 등록, Provider, 입력과 출력",
    "테스트만 요청했는데 왜 설정 코드도 실행됐을까?"
  ],
  "A16": [
    "저장소, 직접·전이 의존성, api·implementation, 버전 카탈로그, 충돌 해결",
    "libs.versions.toml에 적은 버전과 최종 선택된 버전이 다르면 어떻게 조사할까?"
  ],
  "A17": [
    "build type, product flavor, build variant, source set, manifest·리소스 병합, applicationId",
    "demoDebug와 fullRelease가 다른 주소로 접속한 이유는 무엇일까?"
  ],
  "A18": [
    "Kotlin·Java 컴파일, D8과 DEX, R8 최적화, 리소스 처리, 서명, APK와 AAB",
    "릴리스에서만 리플렉션 호출이 실패하면 어떤 규칙을 살펴볼까?"
  ],
  "A19": [
    "Jenkins 에이전트와 Wrapper, 의존성 캐시, 구성 캐시, 빌드 캐시, UP-TO-DATE와 FROM-CACHE",
    "결과가 재사용됐다는 근거와 구성이 재사용됐다는 근거는 어떻게 다를까?"
  ],
  "A20": [
    "val·var, nullable, 안전 호출, data class, sealed interface, 확장 함수와 람다",
    "val로 선언한 변경 가능 목록의 내용까지 고정될까?"
  ],
  "A21": [
    "Activity, Service, BroadcastReceiver, ContentProvider, Intent, Manifest, Context",
    "Service를 만들면 작업 스레드도 자동으로 생길까?"
  ],
  "A22": [
    "Activity·Fragment와 Fragment의 View 생명주기, 태스크와 백 스택, 구성 변경",
    "회전 후에도 예전 View를 참조하면 어떤 문제가 생길까?"
  ],
  "A23": [
    "ViewModel, SavedStateHandle, remember, rememberSaveable, 영속 저장",
    "선택한 사진 ID와 원본 파일은 각각 어디에 남길까?"
  ],
  "A24": [
    "단방향 데이터 흐름, UI 상태와 이벤트, ViewModel, Repository, 의존성 주입, 필요할 때의 도메인 계층",
    "테스트가 특정 장치에 묶이면 어느 의존성을 바깥에서 주입할까?"
  ],
  "A25": [
    "Room·DAO·트랜잭션, DataStore, 캐시, WorkManager",
    "프로세스가 다시 시작돼도 남아야 할 데이터와 작업은 무엇일까?"
  ],
  "A26": [
    "XML·View 갱신과 선언형 UI, 상태 읽기, 리컴포지션, 상태 끌어올리기, Effect와 key",
    "UI가 다시 그려질 때마다 네트워크 요청이 생긴 이유는 무엇일까?"
  ],
  "A27": [
    "메인 스레드, 프레임 신호, 측정·배치·그리기, RenderThread, SurfaceFlinger",
    "데이터는 이미 왔는데 표시만 늦으면 어느 구간부터 볼까?"
  ],
  "A28": [
    "Looper, MessageQueue, Handler, 블로킹, 프레임 지연과 ANR",
    "UI가 멎을 때 CPU 사용률이 낮을 수도 있을까?"
  ],
  "A29": [
    "스레드와 코루틴, suspend, continuation, delay와 Thread.sleep",
    "suspend를 붙인 무거운 계산이 왜 여전히 UI를 멈출까?"
  ],
  "A30": [
    "CoroutineContext, Main·Default·IO, withContext와 메인 안전성",
    "호출자가 매번 디스패처를 고르지 않게 하려면 누가 전환을 책임질까?"
  ],
  "A31": [
    "CoroutineScope, Job 트리, launch와 async·await, coroutineScope, viewModelScope",
    "두 번째 작업을 시작하기 전에 첫 번째 결과를 await하면 어떻게 될까?"
  ],
  "A32": [
    "협력적 취소, CancellationException, finally, timeout, supervisorScope와 예외 전파",
    "예외를 모두 삼킨 재시도 루프가 화면을 나가도 계속되는 이유는 무엇일까?"
  ],
  "A33": [
    "차가운 Flow와 공유 스트림, StateFlow·SharedFlow, map·combine·flatMapLatest, 버퍼와 최신값",
    "오래된 요청이 새 결과를 덮지 않게 하려면 어떤 작업을 취소해야 할까?"
  ],
  "A34": [
    "callbackFlow·awaitClose, stateIn·WhileSubscribed, repeatOnLifecycle, collectAsStateWithLifecycle",
    "화면이 사라져도 등록이 당장 해제되지 않는 것이 언제 정상일까?"
  ],
  "A35": [
    "runTest, 테스트 디스패처, 가상 시간, 가짜 데이터 공급자, 등록·해제 횟수",
    "값 검증만 통과하고 중복 구독을 놓치는 테스트에 무엇을 추가할까?"
  ],
  "A36": [
    "Android Automotive OS(AAOS)는 차량에서 실행된다. Android Auto는 휴대전화에서 제공하는 경험을 차량 화면에 투사한다.",
    "화면 모양이 같아도 어떤 API를 쓸 수 있는지가 달라지는 이유는 무엇일까?"
  ],
  "A37": [
    "Vehicle HAL(VHAL), IVehicle, CarService, Car API, CarPropertyManager",
    "VHAL에서 값이 바뀌었다는 관찰만으로 앱 콜백 도착을 보장할 수 있을까?"
  ],
  "A38": [
    "property ID, area ID, 자료형, 단위, 접근 권한, STATIC·ON_CHANGE·CONTINUOUS, timestamp와 status",
    "0이라는 정상값과 읽을 수 없는 상태를 어떻게 구분할까?"
  ],
  "A39": [
    "Car 서비스 연결, 등록 성공 여부, 이벤트 콜백, 구독 해제와 재연결",
    "앱이 연결된 상태와 특정 속성을 구독하는 상태는 왜 따로 관리할까?"
  ],
  "A40": [
    "Android 사용자, 사용자별 앱 데이터, 탑승자 영역, 화면과 오디오 영역",
    "차량 전체 값과 사용자 개인 설정을 같은 저장소 키로 다뤄도 될까?"
  ],
  "A41": [
    "차량 전원 상태, CarPowerManagementService, 절전·재개·종료, 화면 생명주기",
    "복귀 직후 마지막 수신값을 지금 측정한 값으로 표시해도 될까?"
  ],
  "A42": [
    "데이터의 단위·상태·신선도, 구독 수명, 앱 상태와 렌더링",
    "단위 오류, 오래된 캐시, 중복 등록, 권한 부족을 어떤 순서로 가려낼까?"
  ]
};
