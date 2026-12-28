export default `
kotlin Kotlin 상태 읽기
paper 데이터|box 목록|phone UI
val photos|val은 다른 참조의 대입을 제한해요. 참조 대상이 가변 객체이면 내부 데이터는 바꿀 수 있어요.|val photos = mutableListOf("cat")
원소 추가|람다는 동작을 값처럼 전달해요. 여기서는 원소 하나를 추가하는 동작을 실행해요.|photos.apply { add("dog") }
photos.size는 얼마일까요?|1|컴파일 오류
2장|2|참조를 교체한 것이 아니므로 두 원소가 있어요. data class도 내부 가변 값까지 자동으로 불변으로 만들지는 않아요.|photos.size
nullable 변수가 null이면 photos?.size의 결과는?|null|안전 호출|값 없음|null|0|?.는 null이면 호출을 건너뛰어요. 로딩, 오류, 빈 성공을 구분하려면 sealed interface로 상태를 나눌 수 있어요.

components 컴포넌트와 Intent
phone 공유 요청|paper Manifest|gear 수신자
ACTION_SEND|Intent는 수행할 일과 데이터를 전달해요. 사진 공유 예시에서는 이미지 MIME 타입을 지정했어요.|Intent.ACTION_SEND~image/jpeg
필터 일치|Activity는 화면 진입점, Service는 UI 없는 작업, BroadcastReceiver는 방송 수신, ContentProvider는 데이터 접근을 맡아요.|action + category + MIME
공유를 받아 편집 화면을 열 진입점은?|ContentProvider만|Gradle Task
편집 화면|Activity|해당 요청을 처리할 수 있는 Activity가 선택돼요. Context는 컴포넌트 실행이나 시스템 서비스 조회 등에 쓰여요.|startActivity(intent)
Service를 선언하면 자동으로 별도 스레드가 생길까요?|작업 요청|Service|기본 메인 스레드|아니요|항상 생성|기본 Service 콜백은 앱의 메인 스레드에서 실행돼요. 오래 걸리는 처리는 별도로 관리해요.

lifecycle 회전과 생명주기
phone Activity A|switch 화면 전환|phone 복귀한 화면
사진 42 선택|기본 구성으로 화면을 회전해요. 같은 태스크의 같은 화면이며 앱 프로세스는 살아 있어요.|onCreate → onStart → onResume
기존 화면 종료|기존 Activity 인스턴스가 파괴되고 새 인스턴스가 만들어져요. Fragment의 View는 Fragment 자체보다 먼저 사라질 수도 있어요.|onPause → onStop → onDestroy
기존 View 참조를 그대로 사용해도 될까요?|항상 가능|회전 전 View만 사용
새 View 생성|새 View에 연결|새 생명주기에 맞춰 관찰자를 묶고 화면을 다시 그려요. Fragment의 뷰 바인딩은 onDestroyView에서 참조를 정리해요.|viewLifecycleOwner
홈으로 이동했다가 인스턴스가 살아 있는 채 돌아오면?|홈 이동|중지|기존 화면 재개|재사용 가능|반드시 새 인스턴스|홈 이동은 뒤로 가기로 화면을 백 스택에서 제거하는 동작과 달라요.

state 상태 복원
phone 선택 화면|box ViewModel|db 저장 상태
사진 ID 42|값을 어디에 둘지는 얼마나 오래 살아야 하는지에 따라 달라요. remember는 해당 컴포지션 안에서 값을 기억해요.|remember { … }
구성 변경|회전으로 Activity가 재생성돼도 같은 범위의 ViewModel은 유지돼요. 그런데 이후 시스템이 앱 프로세스를 종료했어요.|viewModel.selectedId = 42
프로세스 종료 후 메모리의 ViewModel 자체는?|자동으로 디스크에 저장|항상 같은 객체
메모리 소멸|사라짐|시스템이 태스크를 복원할 때는 SavedStateHandle이나 rememberSaveable에 남긴 작은 상태를 이용해 데이터를 다시 로드해요.|savedStateHandle["id"] = 42
저장한 ID로 시스템 복원 후 사진을 다시 불러오려면?|ID 복원|새 ViewModel|저장소 조회|ID로 재조회|이전 힙 복원|원본 파일은 별도 영속 저장소에 두고 복원 가능한 작은 식별자를 상태에 남겨요.

architecture 단방향 데이터 흐름과 DI
phone UI|box ViewModel|db Repository
새로고침|UI에서 사용자 동작을 전달해요. 화면은 받은 상태를 표시하고 데이터 출처를 직접 고르지 않아요.|onRefresh()
상태 관리|ViewModel이 저장소를 호출하고 결과를 UI 상태로 바꿔요. 여러 화면이 공유할 복잡한 규칙은 도메인 계층으로 분리할 수 있어요.|class PhotosVM(val repo: Photos)
서버 없이 타임아웃을 재현할 교체 지점은?|버튼 색상|Activity 생성 순서
가짜 구현|Repository 의존성|생성자로 주입한 구현을 교체해요. 같은 UI가 로딩과 실패 상태를 어떻게 표현하는지 확인할 수 있어요.|PhotosVM(FakePhotos())
실제 서버 연결까지 검증하려면?|실제 요청|응답 처리|실제 구현|통합 검사 추가|가짜 구현만 확인|대역을 사용한 검사로는 실제 서버와의 통신을 확인하지 못해요.

storage 저장과 백그라운드 작업
db Room|box 작업 요청|clock 실행 조건
앨범 저장|관계형 데이터는 Room의 DAO로 읽고 관련 변경은 트랜잭션으로 묶어요. 작은 사용자 설정에는 DataStore를 쓸 수 있어요.|db.withTransaction { … }
동기화 예약|앱을 떠난 뒤에도 필요하고 즉시 실행할 필요는 없는 동기화예요. 네트워크 연결 조건을 지정했어요.|NetworkType.CONNECTED
지속적인 작업 예약에 맞는 도구는?|remember|화면의 일시적인 작업
조건 충족 후|WorkManager|WorkManager는 제약과 시스템 스케줄에 따라 실행해요. 특정 시각의 정확한 실행을 보장하지 않아요.|enqueue(request)
화면을 닫으면 필요 없는 미리보기라면?|임시 이미지|화면 범위|이탈 시 취소|화면 수명에 연결|항상 영속 예약|사용 목적이 사라지면 취소할 수 있도록 해당 화면의 스코프에 연결해요.

compose View와 Compose
paper 상태|phone 컴포지션|gear Effect
photoId = 42|View에서는 찾아낸 뷰를 직접 갱신할 수 있어요. Compose는 읽은 상태가 바뀌면 필요한 UI를 다시 구성해요.|Text(title)
제목 변경|같은 컴포지션 위치에 머물고 photoId는 42 그대로예요. 제목만 변경돼 관련 UI가 다시 구성됐어요.|LaunchedEffect(photoId) { load(photoId) }
이 변화만으로 Effect가 다시 시작될까요?|재구성마다 재시작|항상 두 번 실행
키 유지|아니요|같은 위치의 효과는 키가 같으면 재시작하지 않아요. 상태를 공통 부모로 올리면 여러 자식이 한 값을 볼 수 있어요.|42 → 42
키를 43으로 변경하면 진행 중이던 Effect는?|42 → 43|키 변경|새 요청|취소 후 재시작|영구 유지|기존 코루틴의 취소를 요청하고 새 키로 시작해요. 취소 가능한 작업으로 작성해야 해요.

frame 화면 한 프레임
clock 프레임 신호|cpu 메인 스레드|phone 화면 합성
60Hz|60Hz 화면의 갱신 간격은 약 16.7ms예요. 프레임 시작에 맞춰 작업을 시작하는 단순 예시예요.|1000 / 60 ≈ 16.7ms
계산 30ms|메인 스레드에서 30ms를 계산에 쓴 뒤 측정, 배치, 그리기를 준비해요. 렌더링과 합성에도 시간이 필요해요.|UI 작업 → RenderThread → SurfaceFlinger
다음 갱신까지 새 화면을 준비할 수 있을까요?|항상 가능|무조건 ANR
기한 초과|이번 기한을 놓침|계산만으로 이미 한 주기를 넘겼어요. RenderThread의 렌더링과 SurfaceFlinger의 합성 구간도 별도로 관찰해요.|30ms > 16.7ms
120Hz로 바꾸면 갱신 간격은?|120Hz|약 8.3ms|더 짧은 주기|약 8.3ms|약 33ms|주사율이 높을수록 프레임 사이 간격이 짧아져요. 실제 기한은 시스템 타임라인에서 확인해요.
`;
