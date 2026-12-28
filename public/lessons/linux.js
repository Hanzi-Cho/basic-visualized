export default `
process 프로세스와 환경 변수
terminal 부모 셸|branch 자식 셸|paper 출력
MODE=demo|셸 변수에 값을 넣고 export해서 자식 프로세스의 환경으로 전달해요.|export MODE=demo
MODE=full|자식은 물려받은 환경을 자신의 공간에서 바꿔요. 자식이 종료된 다음 부모 값을 다시 읽어요.|sh -c 'MODE=full; echo "$MODE"'
부모의 MODE 값은?|full|사라짐
demo|demo|자식이 바꾼 환경은 부모 변수에 역으로 반영되지 않아요. Jenkins의 서로 다른 sh 스텝에서도 이 차이를 살펴보세요.|echo "$MODE"
부모 셸 자체에서 MODE=full을 실행했다면?|demo|현재 셸 대입|full|full|demo|같은 셸의 변수에 직접 값을 대입했으니 다음 줄에서도 full이 보여요.

pipes 파이프와 종료 코드
terminal 첫 명령|branch 파이프|test 종료 코드
false|Bash에서 첫 명령은 실패하고 마지막 명령은 성공해요. 기본 설정에서 파이프는 앞 명령의 표준 출력을 뒤 명령의 표준 입력에 연결해요.|false ｜ true
true|마지막 명령이 성공했어요. 파이프라인 전체의 종료 상태를 바로 확인해요.|echo $?
pipefail을 끈 기본 Bash의 결과는?|1|127
0|0|기본적으로 마지막 명령의 상태를 써요. 실제 실패가 가려질 수 있어요. Jenkins에서 사용되는 셸 종류도 확인하세요.|0
Bash에서 set -o pipefail을 켜고 같은 명령을 실행하면?|false|true|1|1|0|하나라도 실패하면 가장 오른쪽에 있는 실패 명령의 상태가 반환돼요.

redirect 표준 출력과 오류
terminal 프로세스|switch 파일 디스크립터|paper 로그
out과 err|도구가 표준 출력에 out, 표준 오류에 err를 한 번씩 써요. 시작 때 두 스트림은 모두 터미널로 향해요.|tool > build.log
1번만 파일로|0은 표준 입력, 1은 표준 출력, 2는 표준 오류예요. >는 기본적으로 1번의 목적지를 바꿔요.|1 → build.log~2 → 터미널
build.log에 기록되는 내용은?|err만|둘 다
out|out만|명령이 실패해도 오류 원인이 파일에 없을 수 있어요. 두 스트림의 목적지를 따로 추적하세요.|cat build.log
tool > build.log 2>&1을 쓰면?|out과 err|2를 1과 연결|둘 다|두 스트림 모두|표준 출력만|왼쪽부터 파일로 보낸 뒤 그 목적지를 2번에 복제해요. 순서를 바꾸면 결과가 달라져요.

permissions 실행 권한과 경로
folder gradlew|lock 권한|terminal 실행
현재 폴더|Wrapper 파일이 현재 폴더에 있고 유효한 인터프리터가 있어요. 다른 제한은 없다고 가정해요.|ls -l ./gradlew
-rw-r--r--|소유자에게 읽기와 쓰기는 있지만 실행 비트가 없어요. 현재 사용자는 파일 소유자예요.|./gradlew test
직접 실행하면 어떤 결과가 나올까요?|테스트 통과|파일 없음
실행 거절|Permission denied|파일이 존재하는 것과 실행 가능한 것은 달라요. 저장소에 기록된 실행 비트와 CI 체크아웃 결과를 비교해요.|git ls-files --stage gradlew
소유자 실행 비트를 추가하고 같은 경로를 호출하면?|./gradlew|u+x|실행 시작|실행 가능|무조건 테스트 성공|실행 권한은 시작 조건이에요. 실제 빌드 결과는 JDK, 의존성, 테스트에 달려 있어요.
`;
