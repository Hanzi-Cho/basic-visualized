export default `
tools Gradle과 빌드 도구
terminal Gradle Wrapper|gear Gradle|box AGP
./gradlew|같은 프로젝트를 서로 다른 컴퓨터에서 빌드해요. 저장소에 포함된 Wrapper가 프로젝트에서 사용할 Gradle 배포판을 선택해요.|./gradlew :app:assembleDebug
작업 그래프|Gradle은 JDK에서 실행돼요. 적용된 플러그인이 등록한 작업 중 요청에 필요한 것들을 연결해요.|plugins {~  id("com.android.application")~}
Android용 작업과 변형을 제공하는 것은?|Wrapper|JDK
debug APK|Android Gradle Plugin|AGP가 Android SDK 도구를 사용하는 작업과 변형을 구성해요. Wrapper, Gradle, AGP, JDK는 각자 역할과 호환 버전이 달라요.|app/build/outputs/apk/debug/
compileSdk만 바꾸면 Wrapper가 선택하는 Gradle 버전도 바뀔까요?|compileSdk 변경|배포판 유지|호환성 확인|그대로다|함께 바뀐다|compileSdk는 컴파일에 쓸 Android API 수준을 지정해요. Gradle 배포판은 gradle-wrapper.properties에서 정해요.

dsl Kotlin DSL과 Groovy DSL
paper settings|folder 모듈|gear android 블록
:app 포함|DSL은 특정 작업을 표현하는 언어예요. settings.gradle.kts에서 앱 모듈을 등록해요.|include(":app")
플러그인 적용|app/build.gradle.kts의 plugins 블록에서 Android 앱 플러그인을 적용하면 이 프로젝트에 android 설정이 생겨요.|plugins { id("com.android.application") }~android { compileSdk = 35 }
android 블록 안의 compileSdk는 어디에 설정될까요?|모든 모듈|Gradle 자체
:app 설정|해당 앱 모듈|Kotlin DSL의 수신 객체가 있는 람다로 Android 확장을 설정해요. dependencies 블록은 별도로 라이브러리를 선언하는 곳이에요.|dependencies {~  implementation(project(":photo"))~}
같은 모듈에서 Groovy DSL로 표현만 바꾸면 적용 대상이 달라질까요?|settings.gradle|build.gradle|:app 설정|같은 모듈|루트로 이동|Groovy는 클로저로 android { compileSdk 35 }처럼 적을 수 있어요. 사용하는 언어와 적용 범위는 별개예요.

lifecycle 초기화·구성·실행
folder 초기화|gear 구성|terminal 실행
help 요청|구성 캐시를 끈 단일 프로젝트예요. 초기화 단계에서 settings를 읽고 참여할 프로젝트를 정해요.|./gradlew help --no-configuration-cache
구성 출력|빌드 스크립트 최상위 출력은 구성할 때 실행돼요. register는 작업을 지연 등록하고 doLast는 실행할 동작을 담아요.|println("구성")~tasks.register("preview") {~  doLast { println("생성") }~}
help만 요청했을 때 위 두 출력 중 무엇이 보일까요?|생성만|구성과 생성
help 실행|구성만|preview는 help에 필요한 작업이 아니므로 실행되지 않아요. 등록한 작업을 실제 실행하는 시점과 프로젝트를 구성하는 시점은 달라요.|구성~Welcome to Gradle
같은 스크립트로 preview를 요청하면 어떤 순서로 출력될까요?|preview 요청|구성 출력|생성 출력|구성 → 생성|생성 → 구성|구성을 마친 뒤 preview의 doLast가 실행돼요. 이 예제에서는 출력 파일을 선언하지 않았어요.

dependencies 의존성 그래프와 버전
phone app|box photo|box codec
photo 사용|앱은 사진 모듈에 의존해요. 앱에서 codec 클래스를 직접 import하려는 상황이에요.|implementation(project(":photo"))
implementation|photo는 codec을 내부 구현에만 써요. 다른 경로로는 앱이 codec에 의존하지 않는다고 가정해요.|implementation(libs.codec)
앱의 컴파일 경로에 codec이 노출될까요?|항상 노출|버전이 최신이면 노출
직접 사용 불가|노출되지 않음|implementation은 소비자의 컴파일 경로에 내부 의존성을 공개하지 않아요. 런타임에는 필요한 라이브러리가 들어갈 수 있어요.|./gradlew :app:dependencies
photo가 codec 타입을 공개 API에 쓰고 api로 선언한다면?|photo 사용|api 선언|컴파일 가능|앱에도 보임|런타임에만 보임|api 의존성은 소비자의 컴파일 경로에 포함돼요. 버전 카탈로그의 요청과 최종 버전이 다르면 dependencyInsight로 선택 경로를 확인해요.

variants 빌드 변형과 소스 세트
folder 제품 종류|gear 빌드 유형|phone 최종 리소스
demo|제품 종류가 demo와 full인 한 차원, 빌드 유형은 debug와 release예요. 필터가 없으면 조합은 네 개예요.|src/main/res → 공통~src/demo/res → 체험판
debug|같은 이름의 문자열을 main, demo, debug에 각각 정의했어요. demoDebug 전용 리소스는 아직 없어요.|src/debug/res → 개발용~./gradlew :app:assembleDemoDebug
demoDebug에 들어가는 문자열은?|공통|체험판
개발용|개발용|같은 리소스라면 이 예제의 우선순위는 변형 전용, 빌드 유형, 제품 종류, main 순이에요. applicationId도 변형별로 달라질 수 있어요.|demoDebug > debug > demo > main
demoDebug에만 같은 이름의 실험용 문자열을 더하면?|demo|debug|실험용|실험용|개발용|변형 전용 리소스가 우선해요. 클래스 중복을 같은 방식으로 덮어쓸 수 있는 것은 아니에요.

artifacts 컴파일에서 APK까지
paper 소스와 리소스|cpu 바이트코드|box 배포 파일
Kotlin · Java|소스는 JVM 바이트코드로 컴파일돼요. 리소스는 AAPT2로 처리되고 매니페스트도 병합돼요.|src/main/java~src/main/res
DEX|일반적인 축소 없는 빌드에서는 D8이 바이트코드를 DEX로 변환해요. 최적화 빌드에서는 R8이 축소와 최적화도 맡아요.|./gradlew :app:assembleDebug
일반적인 debug 빌드에서 기기에 설치할 파일은?|AAB 그대로|Kotlin 소스
서명된 APK|서명된 APK|APK는 기기에 설치할 수 있는 패키지예요. AAB는 기기별 APK를 만들기 위한 게시 형식이에요.|app-debug.apk
R8을 켠 릴리스에서 리플렉션으로만 쓰는 클래스가 사라지면?|release|R8 축소|누락 가능|유지 규칙 검토|화면 배율 변경|간접 참조를 분석기가 놓칠 수 있어요. 누락된 클래스와 대응하는 최소 유지 규칙을 확인해요.

cache CI와 빌드 캐시
server CI 에이전트|gear 태스크 입력|box 산출물
새 작업 폴더|같은 커밋을 다른 에이전트에서 받아요. JDK, Wrapper, 요청한 변형까지 맞춘 뒤 실행 결과를 비교해요.|./gradlew :app:assembleDebug --build-cache
캐시 일치|캐시 가능한 작업에 로컬 출력이 없어요. 입력 키가 같은 이전 출력이 연결된 공유 빌드 캐시에 있어요.|:app:compileDebugKotlin
이 출력을 캐시에서 복원했다는 표시는?|UP-TO-DATE|NO-SOURCE
FROM-CACHE|FROM-CACHE|빌드 캐시는 작업 출력을 재사용해요. 구성 캐시는 구성 결과를, 의존성 캐시는 받은 모듈과 메타데이터 등을 재사용해요.|:app:compileDebugKotlin FROM-CACHE
같은 작업 폴더에서 입력과 출력이 모두 그대로여서 실행을 건너뛰면?|기존 폴더|입출력 동일|로컬 유지|UP-TO-DATE|FROM-CACHE|작업의 이전 출력이 이미 유효해요. 외부에서 결과를 복원할 필요가 없어요.
`;
