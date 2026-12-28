export default `
preview 내 기기에서만 성공한 빌드
folder 작업 폴더|server Jenkins|phone 테스트 앱
640 · demo|사진 앱의 절약 모드는 640px로 통과해요. 저장한 뒤 파일을 다시 담지 않았을 수 있고, 로컬은 demoDebug로 실행했어요.|git diff --staged → 160 → 320~git diff → 320 → 640
커밋은 320|CI도 demoDebug를 사용해요. 에이전트가 받은 커밋은 320을 담고 있고 두 검사는 모두 640을 기대해요.|git show HEAD:Preview.java~./gradlew :app:testDemoDebugUnitTest
가장 먼저 고칠 곳은?|Jenkins 검사 비활성화|화면 캐시 삭제
검사 실패|누락된 변경 커밋|비교할 변형은 이미 같고 소스가 달라요. 다시 add하고 커밋한 뒤 CI가 새 리비전을 받았는지 확인해요.|로컬 640 ≠ CI 320
같은 커밋으로 맞췄지만 로컬은 demoDebug, CI는 fullRelease라면 다음 비교는?|같은 커밋|다른 변형|다른 결과|소스 세트와 변형 설정|항상 다시 add|같은 코드도 포함되는 리소스, 최적화, 환경 변수에 따라 결과가 달라질 수 있어요.

stale 화면 복귀 후 오래된 사진
cloud 이미지 서버|box Repository|phone 사진 화면
v2 응답|서버가 v2를 보냈고 앱 로그와 로컬 DB에도 v2가 확인됐어요. 화면에는 아직 v1이 보여요.|HTTP 200 · ETag v2
DB는 최신|화면이 다시 시작되었지만 이전 View의 수집이 취소된 뒤 새 수집자는 0명이에요.|db.version = 2~subscribers = 0
다음으로 확인할 경계는?|DNS 레코드|서버의 디스크
v1 유지|UI 생명주기와 수집|수신과 저장은 끝났으니 화면의 상태 구독부터 확인해요. 새 View에 맞춰 수집을 연결하고 최신 상태를 표시하는지 검사해요.|repeatOnLifecycle(STARTED) { … }
구독자와 UI 상태 모두 v2인데 그림만 v1이라면?|서버 v2|상태 v2|그림 v1|이미지 캐시 키와 렌더링|DB 트랜잭션부터 취소|이미 확인한 경계 뒤쪽을 살펴봐요. 이미지 로더의 캐시 키와 버전 연결을 점검해요.
`;
