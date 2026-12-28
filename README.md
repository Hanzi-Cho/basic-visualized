# Basic Visualized

개발 기초를 그림과 코드로 공부하는 한국어 학습 앱입니다. **16개 과목, 83강, 336개 장면**에서 결과를 먼저 예측한 뒤 조건을 바꿔 확인합니다. 강의마다 예측 문제와 복습용 연습 문제가 하나씩 있습니다.

[강의실](https://basic-visualized.vercel.app/) · [Gradle 실습](https://basic-visualized.vercel.app/#/gradle/lifecycle/2) · [Jenkins 연습 문제](https://basic-visualized.vercel.app/#/practice/jenkins) · [개념 사전](https://basic-visualized.vercel.app/#/reference)

## 학습 경로

상단 **전체 과목**에서 수업명이나 Android 과정 번호를 검색하세요. 각 수업의 **직접 실험**에서 조건을 선택하면 그림과 결과가 함께 바뀝니다. Git의 브랜치 수업에서는 커밋 그래프를 단계별로 따라갑니다.

| 과목 | 강의 수 | 직접 확인할 내용 |
| --- | ---: | --- |
| [Git 기초](https://basic-visualized.vercel.app/#/git/staging/1) | 6 | 스테이징, 브랜치, 병합과 복구 |
| [테스트와 빌드](https://basic-visualized.vercel.app/#/testing/unit/1) | 3 | 경계값, 테스트 대역, 로컬과 CI의 입력 |
| [Jenkins](https://basic-visualized.vercel.app/#/jenkins/pipeline/1) | 5 | Jenkinsfile, when과 post, 셸 종료 코드, 병렬 검사 |
| [객체지향](https://basic-visualized.vercel.app/#/oop/identity/1) | 5 | 참조와 복사, 캡슐화, 다형성, 위임과 SOLID |
| [디자인 패턴](https://basic-visualized.vercel.app/#/patterns/strategy/1) | 5 | Strategy, Factory, Observer, Adapter, State |
| [Linux와 셸](https://basic-visualized.vercel.app/#/linux/process/1) | 4 | 환경 변수, 파이프, 출력 방향과 권한 |
| [네트워크](https://basic-visualized.vercel.app/#/network/dns/1) | 4 | DNS, TCP, HTTP 재시도와 캐시 |
| [데이터베이스](https://basic-visualized.vercel.app/#/database/index/1) | 4 | 인덱스, 롤백, 격리 수준, 잠금 |
| [동시성](https://basic-visualized.vercel.app/#/concurrency/race/1) | 3 | 경쟁 조건, Mutex, 교착 상태 |
| [Android 시스템](https://basic-visualized.vercel.app/#/system/layers/1) | 7 | A01–07 · 커널, HAL, Binder, AIDL, 부팅, 시스템 서비스 |
| [AOSP 빌드](https://basic-visualized.vercel.app/#/aosp/tree/1) | 5 | A08–12 · Repo, lunch, Soong, 시스템 이미지, 지연 추적 |
| [Gradle과 DSL](https://basic-visualized.vercel.app/#/gradle/tools/1) | 7 | A13–19 · Kotlin과 Groovy DSL, 태스크, 의존성, 변형, APK와 캐시 |
| [Android 앱](https://basic-visualized.vercel.app/#/android/kotlin/1) | 8 | A20–27 · 생명주기, 상태 복원, 아키텍처, 저장과 렌더링 |
| [Kotlin 코루틴](https://basic-visualized.vercel.app/#/coroutines/looper/1) | 8 | A28–35 · 스레드, 취소와 예외, Flow, 구독, 가상 시간 |
| [AAOS](https://basic-visualized.vercel.app/#/aaos/auto/1) | 7 | A36–42 · VHAL, 차량 속성, 재연결, 사용자와 전원, 속도 표시 |
| [종합 실습](https://basic-visualized.vercel.app/#/cases/preview/1) | 2 | CI에서만 실패한 빌드와 복귀 후 오래된 사진의 원인 찾기 |

## 먼저 해 볼 실험

1. [Gradle](https://basic-visualized.vercel.app/#/gradle/lifecycle/2)에서 `help`와 `preview`를 번갈아 요청합니다. 두 번째 출력문을 `doLast` 밖으로 옮기면 무엇이 바뀔까요?
2. [Jenkins](https://basic-visualized.vercel.app/#/jenkins/when/1)에서 `main`과 실패 코드를 고릅니다. `|| true`를 붙인 뒤 Release와 post의 결과를 각각 비교합니다.
3. [코루틴](https://basic-visualized.vercel.app/#/coroutines/structured/1)에서는 사진과 메타데이터 요청의 시작 시점을 바꿔 타임라인을 비교합니다.
4. [AAOS](https://basic-visualized.vercel.app/#/aaos/speed/1)에서는 5초 유예를 두고 6초간 화면을 떠나 봅니다. 콜백이 해제된 후에도 마지막 속도가 남는 경우를 찾습니다.

강의 그림과 직접 실험은 수업별 가정에 따른 시뮬레이션입니다. **실전 터미널**에서는 브라우저 안에서 Bash, Git, SQLite를 실행합니다. Jenkins 서버, Android 기기, 차량에는 연결하지 않습니다. 실제 버전과 환경에 따른 차이는 강의 아래 참고 문서에서 확인하세요.

## 실전 터미널

상단 **실전 터미널**을 누르고 `git sttus`와 `history`부터 입력해 보세요. 왼쪽의 두 Preview.java를 누르면 각각 스테이징 전후의 변경 줄이 보입니다. 640px를 커밋한 다음 **병합**에서 두 가지 병합을 시도하세요. 같은 환경에서 Bash, SQLite, HTTP와 셸 검사도 실험할 수 있습니다.

실습 저장소는 현재 브라우저에 저장됩니다. 초기화하면 이 저장소, 명령 기록과 DB가 지워집니다. 원격 GitHub와 PC 파일에는 연결하지 않습니다. [10분 실습과 16개 과목별 확장 계획](docs/practical-labs.md)을 참고하세요.

## Git 기초

고양이 사진의 너비를 320px로 바꾸고 `git add`를 실행한 뒤 640px로 다시 저장했습니다. 지금 일반 커밋을 만들면 어느 값이 기록될까요?

| 수업 | 직접 확인할 내용 |
| --- | --- |
| [01 스테이징과 커밋](https://basic-visualized.vercel.app/#/git/staging/1) | 저장한 파일과 다음 커밋에 담기는 파일의 차이 |
| [02 변경 사항 비교](https://basic-visualized.vercel.app/#/git/diff/1) | 세 가지 diff가 비교하는 두 공간 |
| [03 브랜치와 HEAD](https://basic-visualized.vercel.app/#/git/branch/1) | 현재 브랜치와 커밋의 관계 |
| [04 병합과 충돌](https://basic-visualized.vercel.app/#/git/merge/1) | 같은 줄을 다르게 고쳤을 때 해결 순서 |
| [05 리베이스](https://basic-visualized.vercel.app/#/git/rebase/1) | 변경을 다시 적용하면서 달라지는 부모와 커밋 ID |
| [06 변경 되돌리기](https://basic-visualized.vercel.app/#/git/undo/1) | 스테이징 취소와 공유된 변경의 복구 |

## 공부하는 방법

- 강의의 이전·다음 버튼이나 방향키로 장면을 옮깁니다. 자동 재생은 예측 문제에서 멈춥니다.
- [첫 실험](https://basic-visualized.vercel.app/#/git/staging/3)에서 **직접 실험**을 누르고 그대로 커밋해 봅니다. 작업 파일·스테이징·커밋 검사 결과가 갈리면 add와 commit을 조합해 세 검사를 통과시켜 보세요.
- 수업별 예측과 별도의 연습 문제로 복습합니다. 마지막 장면만 방문해도 문제 해결로 기록되지 않습니다.
- 진도와 테마는 브라우저에 저장합니다. 저장이 차단되면 현재 탭에서만 유지됩니다. 공유 링크에는 장면 위치만 들어갑니다.

강의 안의 간단한 Git 파일 실험은 추적 중인 파일 한 개와 일반 커밋을 가정합니다. 명령 출력은 핵심만 발췌했고 그래프의 문자 ID는 설명용입니다. 자세한 동작은 [Git 공식 문서](https://git-scm.com/docs)를 확인하세요.

## 로컬 실행과 검사

Node.js 22.18 이상, npm, Bash와 Git을 준비합니다. 아래 명령으로 실습 자산을 빌드하고 헤더를 설정한 개발 서버를 실행합니다. [강의실](http://127.0.0.1:4173/)과 [실습실](http://127.0.0.1:4173/studio/)을 최신 Chrome 또는 Edge로 엽니다.

```sh
npm ci --ignore-scripts
npm run dev
```

브라우저 커널 패키지는 Node.js 26.12.1 이상을 선언합니다. Node.js 22.22.1에서 설치 경고가 있지만 이 앱은 브라우저용 파일만 복사합니다. Node용 커널은 실행하지 않습니다. 정적 배포 빌드는 `npm run build`입니다.

서버를 켜 둔 채 별도 터미널에서 수업과 임시 Git 저장소를 검증하고 설치된 Chrome으로 실습 흐름을 확인합니다.

```sh
npm test
npm run test:browser
```

## 수업 편집

| 파일 | 내용 |
| --- | --- |
| `public/catalog.js` | 과목 순서, 강의 구성과 장면 주소 |
| `public/lessons/*.js` | 과목별 상황, 예시 코드, 예측과 변형 문제 |
| `public/reading.js` | Android 과정별 핵심 용어와 질문 |
| `public/trace.js` | 각 주제의 그림과 단계별 상태 |
| `public/experiments.js` | 선택값에 따른 결과 계산과 타임라인 |
| `public/course.js` | Git 수업 순서, 장면, 명령, 해설과 문제 |
| `public/art.js` | 각 공간의 SVG와 커밋 그래프 |
| `public/lab.js` | 파일 상태 전환과 직접 실험 |
| `public/dictionary.js` | 검색용 명령어와 수업 연결 |
| `public/app.js` | 장면 이동, 재생, 진도와 퀴즈 |
| `public/style.css`, `public/courses.css` | 테마, 반응형 화면과 모션 |

새 수업은 해당 과목의 파일에 빈 줄로 구분한 7줄을 추가합니다. 이전에 공유한 링크를 유지하려면 기존 수업의 영문 식별자를 바꾸지 마세요. 예시 코드의 줄바꿈은 `~`, 셸 파이프는 전각 `｜`로 입력합니다.

```text
영문식별자 수업 제목
그림 첫이름|그림 둘째이름|그림 셋째이름
첫 상태|배경 설명|첫 예시
둘째 상태|동작 설명|둘째 예시
예측 질문|오답1|오답2
마지막 상태|정답|해설|출력 예시
변형 질문|첫 상태|둘째 상태|마지막 상태|정답|오답|해설
```

Vercel의 정적 배포 디렉터리는 `public`입니다. 오류 제보에는 강의 링크, 선택한 명령, 기대값과 실제 화면의 차이를 남겨 주세요. 개인 저장소 정보와 인증 정보는 제외해 주세요.

[OS Visualized](https://os-visualized.vercel.app/)와 [온디바이스 AI 들여다보기](https://hanzi-cho.github.io/ondevice-ai-visualized/)의 단계별 학습 방식에서 영감을 받았습니다. 일러스트와 수업 예제는 이 프로젝트를 위해 만들었습니다. [Pretendard](https://github.com/orioncactus/pretendard) 1.3.9를 [SIL Open Font License](public/Pretendard-LICENSE.txt)에 따라 사용합니다.
