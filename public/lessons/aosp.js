export default `
tree AOSP 소스 트리와 Repo
paper Repo manifest|folder frameworks|folder hardware
여러 저장소|Repo는 여러 Git 저장소를 하나의 소스 트리로 관리해요. 매니페스트가 프로젝트 경로와 리비전을 연결해요.|repo manifest -r
frameworks/base|프레임워크 API와 서비스 구현 일부가 이 트리에 있어요. HAL 인터페이스는 다른 저장소에 있을 수 있어요.|frameworks/base/services
frameworks/base 커밋 하나로 전체 트리를 재현할 수 있을까요?|언제나 가능|브랜치 이름만 있으면 충분
별도 리비전|부족해요|hardware/interfaces, packages, device 등 여러 프로젝트의 리비전과 로컬 변경을 함께 알아야 해요.|hardware/interfaces
제품 설정만 바꾼 경우 프레임워크 SHA도 반드시 바뀌나요?|제품 변경|기존 SHA|제품만 변경|그대로일 수 있음|항상 바뀜|device나 vendor 쪽 구성이 별도 저장소라면 프레임워크 이력과 독립적이에요.

target 환경 설정과 제품 선택
terminal 셸|switch lunch|gear 빌드
환경 로드|AOSP 루트에서 현재 셸에 빌드 함수를 불러와요. 새 셸을 열면 다시 준비해요.|source build/envsetup.sh
제품 선택|lunch에서 제품과 빌드 구성을 선택해요. 최근 형식은 제품, 릴리스 구성, 빌드 변형을 조합해요. 정확한 이름은 브랜치별로 확인해요.|lunch <product>-<release>-<variant>
선택한 대상의 빌드를 시작하는 명령은?|repo status|adb logcat
m|m|m은 선택한 환경에서 플랫폼이나 지정한 모듈을 빌드해요. user, userdebug, eng는 제품 빌드의 용도와 디버깅 설정을 달리해요.|m
다른 터미널에서 환경 설정 전에 lunch를 찾을 수 없다면?|새 셸|함수 없음|환경 설정 필요|envsetup.sh 로드|앱 코드 수정|함수는 불러온 셸에 정의돼요. 먼저 현재 디렉터리와 셸 환경을 확인해요.

soong Soong과 Android.bp
paper Android.bp|gear Soong|terminal Ninja
모듈 선언|Blueprint 형식으로 이름, 소스와 의존성을 지정해요. java_library, android_app, cc_library는 산출물 종류가 달라요.|java_library {~  name: "photo",~  srcs: ["Photo.java"],~}
규칙 생성|Soong이 선언을 해석해 의존성과 빌드 규칙을 구성해요. 기존 Android.mk 기반 모듈과 함께 쓰이는 트리도 있어요.|소스 → 컴파일 → 패키징
생성된 작업 규칙을 실행하는 도구는?|Gradle Wrapper|Repo
작업 실행|Ninja|Ninja가 의존성에 따라 필요한 작업을 실행해요. 모듈이 빌드된다고 모든 제품에 포함되는 것은 아니에요.|m photo
Android.bp에 모듈만 추가하고 제품에서 참조하지 않았다면?|모듈 있음|규칙 있음|포함 미확정|포함 여부 별도 확인|항상 이미지에 포함|제품 패키지와 의존성, 설치 가능 여부를 확인해야 해요.

image 시스템 이미지와 파티션
box 모듈|folder 제품 구성|chip 이미지
빌드 성공|boot는 부팅에 필요한 구성 요소를 담고 system, system_ext, product, vendor 등은 역할별로 파일을 담아요. 실제 배치는 제품마다 달라요.|m PhotoApp
설치 대상 확인|선택한 제품에 PhotoApp과 그 모듈을 요구하는 패키지가 없어요. 기본 포함 규칙에도 해당하지 않아요.|PRODUCT_PACKAGES
모듈 단독 성공만으로 이미지에도 들어갔다고 볼 수 있나요?|반드시 설치됨|자동으로 vendor에 포함
포함 안 됨|아니요|빌드 가능 여부와 이미지 설치 여부는 달라요. 선택한 제품의 설치 목록에서 실제 경로를 확인해요.|제품 설치 파일 목록 확인
다른 제품용 이미지를 실행하고 있다면 새 모듈이 보일까요?|새 모듈|제품 A|제품 B 실행|보장할 수 없음|항상 보임|현재 실행 중인 제품과 빌드 대상, 이미지 리비전이 같은지 대조해야 해요.

debug 증거로 지연 추적하기
box 패키지|cpu 프로세스|clock 타임라인
버전 일치|합성한 사례예요. 먼저 설치 패키지 정보가 기대한 빌드와 같은지 대조해요.|adb shell dumpsys package example.photo
프로세스 실행|시스템 상태는 dumpsys, 시간순 사건은 logcat에서 확인해요. 이 사례에서는 앱이 실행됐고 요청도 완료됐어요.|요청 0ms → 완료 40ms
화면이 400ms에 그려졌다면 다음에 볼 구간은?|앱 설치 전|소스 내려받기
360ms 공백|요청 완료 후 렌더링|Perfetto에서 메인 스레드와 프레임 타임라인을 대조해요. 구간 차이는 원인 후보를 좁히는 단서예요.|400 − 40 = 360ms
설치 버전부터 다르면 먼저 확인할 것은?|버전 불일치|관찰 대상 확인|측정 보류|설치된 산출물|그리기 최적화|측정한 앱과 분석하는 소스가 같은 리비전인지 먼저 맞춰야 해요.
`;
