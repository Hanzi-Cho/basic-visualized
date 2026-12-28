export default `
pipeline Jenkinsfile 구조
paper Jenkinsfile|server 에이전트|terminal 단계 실행
pipeline|저장소에 빌드 절차를 코드로 둬요. 선언형 문법에서는 pipeline이 전체 실행을 묶고 stages가 작업 단계를 나눠요.|pipeline {~  agent { label 'linux' }~  stages { … }~}
linux|실행 가능한 linux 레이블의 에이전트에 작업 공간을 할당해요. stage는 진행 상황을 보여 줄 이름이고 steps에 동작을 적어요.|stage('Test') {~  steps { sh './gradlew test' }~}
실제로 셸 명령을 실행하는 부분은?|stage 이름|label
테스트 실행|sh 스텝|sh는 에이전트에서 스크립트를 실행해요. 에이전트에 JDK와 실행 가능한 Wrapper가 있어야 해요.|sh './gradlew test'
조건에 맞는 에이전트가 모두 오프라인이면 테스트가 즉시 실행될까요?|작업 제출|할당 대기|시작 전|대기한다|컨트롤러에서 대신 실행|최상위 agent가 할당되기 전에는 그 작업 공간을 쓰는 단계가 시작되지 않아요.

when 브랜치 조건과 post
branch 브랜치|gear Release|paper post
feature|Multibranch Pipeline에서 feature 브랜치를 빌드해요. Test는 통과했고 Release는 main에서만 실행돼요.|stage('Release') {~  when { branch 'main' }~  steps { echo '후보 생성' }~}
조건 불일치|Release의 when 평가가 거짓이면 그 단계는 건너뛰어요. 실패한 단계와 구분해서 보세요.|post {~  always { echo '기록' }~}
파이프라인 수준의 always 블록은 어떻게 될까요?|건너뜀|실패로 판정
기록 실행|실행함|일반적인 파이프라인 종료 시 always가 실행돼요. when의 branch 조건은 Multibranch Pipeline을 전제로 해요.|기록
main에서 검사도 성공했다면 후보 생성과 기록은?|main|후보 생성|기록 실행|둘 다 실행|기록만 실행|브랜치 조건을 통과했으므로 Release도 실행돼요.

shell Groovy와 셸의 경계
paper Groovy|terminal 셸|box 결과
작은따옴표|환경 변수 MODE가 demo로 설정됐어요. 작은따옴표 Groovy 문자열 안의 달러 표시는 그대로 셸에 전달돼요.|environment { MODE = 'demo' }~steps { sh 'echo "$MODE"' }
변수 확장|셸이 받은 명령에서 큰따옴표 안의 $MODE를 확장해요. Groovy에서 문자열을 만드는 시점과 달라요.|echo "$MODE"
누가 MODE를 demo로 바꿨을까요?|Git|Groovy 보간
demo|셸|첫 단계에서는 문자열 그대로, 다음 단계에서는 셸 변수로 처리했어요. 이 예시는 공개된 예제 값만 사용해요.|demo
Groovy에서 echo "모드 \${env.MODE}"를 바로 호출하면?|Groovy 보간|셸 없음|모드 demo|Groovy가 치환|셸이 치환|큰따옴표 안의 표현식을 Groovy가 먼저 평가해요. Jenkins의 echo 스텝은 sh를 실행하지 않아요.

failure 실패가 사라지는 이유
terminal 검사|gear 종료 코드|server 다음 단계
exit 1|검사 스크립트가 오류로 종료돼요. 기본 sh 스텝은 0이 아닌 종료 코드를 실패로 전달해요.|sh './check-preview.sh'
예외 전파|예외를 잡는 코드가 없는 순차 파이프라인이에요. 다음 단계는 성공한 경우에만 실행될 예정이에요.|stage('Release') {~  steps { echo '후보 생성' }~}
지금 Release는 어떻게 될까요?|정상 실행|무한 재시도
실패로 생략|실행되지 않음|Test가 실패해 이후 단계를 건너뛰어요. post의 always로 검사 기록을 남길 수 있어요.|Test ✕ → Release 생략
실패한 명령 뒤에 논리 OR와 true를 붙이면 셸은 어떤 종료 코드를 반환할까요?|검사 실패|true 성공|후속 진행|0|1|true가 마지막에 성공해 실패가 가려져요. returnStatus: true를 쓸 때도 반환값을 직접 판정해야 해요.

parallel 병렬 검사와 결과 수집
branch 검사 분리|server 에이전트|clock 종료
두 작업|독립된 두 검사가 각각 8초와 5초 걸려요. 두 에이전트에서 동시에 시작하고 준비 비용은 무시해요.|parallel {~  stage('Unit') { … }~  stage('Lint') { … }~}
동시 실행|결과를 합치는 다음 단계는 두 검사가 끝나야 시작해요. 서로 다른 작업 공간의 파일은 자동으로 공유되지 않아요.|stash name: 'report', includes: 'out/*.xml'
두 작업을 기다리는 데 걸리는 시간은?|5초|13초
8초|8초|두 검사 중 늦게 끝나는 쪽이 합류 시점을 정해요. 다른 에이전트의 작은 파일은 stash와 unstash로 넘길 수 있어요.|unstash 'report'
두 작업에 각각 독점 실행 슬롯이 필요하고 빈 슬롯이 하나뿐이면?|두 작업|순차 할당|13초|13초|8초|다른 오버헤드 없이 하나씩 실행하면 시간이 합쳐져요. 테스트 보고서는 junit, 보관할 결과물은 archiveArtifacts로 구분해요.
`;
