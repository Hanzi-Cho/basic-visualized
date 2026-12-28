// The reference cards supply editable input only. The shell, Git and SQLite produce all results.
export const labs={
  git:{
    label:'Git',symbol:'git',title:'640px를 커밋하세요',
    text:'같은 파일이 두 목록에 있습니다. 지금 커밋한다면 320과 640 중 어느 값이 기록될까요?',
    steps:[
      ['세 공간 비교','첫 번째 M은 스테이징, 두 번째 M은 그 뒤의 수정입니다. 두 diff를 비교해 보세요.','git status --short','git diff --staged','git diff'],
      ['현재 파일 담기','왼쪽 목록에서 같은 파일이 어떻게 바뀌는지 확인하세요.','git add Preview.java','git diff --staged'],
      ['메시지 남기기','커밋 기록을 눌러 저장한 내용까지 확인하세요.','git commit -m "미리보기 너비를 640px로 변경"','git log --oneline --graph --all','history'],
      ['병합으로 이동','두 가지 병합을 실험하려면 지금 상단 병합 탭을 여세요. 아래 단계는 별도 연습입니다.','git status -sb'],
      ['새 브랜치 실험','원하는 사진 설명을 추가한 뒤 스테이징만 취소해 보세요.','git switch -c caption','echo "고양이 사진" >> README.md','git add README.md','git restore --staged README.md'],
      ['터미널에서 편집','nano에서 문장을 고칩니다. Ctrl X, Y, Enter 순서로 저장하고 닫으세요.','nano README.md','git diff README.md']
    ]
  },
  merge:{
    label:'병합',symbol:'branch',title:'두 브랜치 합치기',
    text:'main에서 640px를 먼저 커밋하세요. feature는 새 파일을, wide는 같은 줄의 960px 변경을 가져옵니다.',
    steps:[
      ['준비 상태 확인','main에 변경이 남았다면 640px 변경만 먼저 커밋하세요. 새 브랜치 실험은 병합 후에 진행하세요.','git status -sb','git branch -v'],
      ['테마 기능 병합','커밋 기록에서 병합 커밋의 부모 두 개를 확인하세요.','git merge feature','git log --graph --oneline --all'],
      ['충돌 재현','두 브랜치가 같은 줄을 수정했습니다. 충돌한 파일을 열어 두 버전을 비교하세요.','git merge wide','git status'],
      ['충돌 해결','편집 탭에서 남길 쪽을 선택하거나 충돌 표시를 직접 지워 저장합니다. 저장한 뒤 파일을 담고 커밋하세요.','git add Preview.java','git commit -m "너비 충돌 해결"'],
      ['중단할 경우','병합 도중에만 실행합니다. 시작 전부터 있던 변경은 먼저 보관하세요.','git merge --abort']
    ]
  },
  shell:{
    label:'셸',symbol:'terminal',title:'셸의 실제 종료 코드',
    text:'하나의 Bash 세션입니다. 환경 변수와 현재 디렉터리가 다음 명령에도 유지됩니다.',
    steps:[
      ['부모와 자식','자식 셸에서 변수만 바꾸면 부모 셸의 값도 달라질까요?','export MODE=demo',`sh -c 'MODE=full; echo "$MODE"'`,'echo "$MODE"'],
      ['파이프의 실패','같은 파이프를 두 번 실행하고 마지막 숫자를 비교하세요.','set +o pipefail; false | true; echo $?','set -o pipefail; false | true; echo $?'],
      ['오류를 파일에 기록','명령이 실패해도 셸은 다음 입력을 기다립니다.','cat missing.txt 2> error.log','cat error.log','ls -la'],
      ['권한 확인','실행 비트를 뺀 뒤 오류를 보고 원상 복구해 보세요.','chmod -x check.sh','./check.sh work','chmod +x check.sh','history']
    ]
  },
  sql:{
    label:'SQL',symbol:'list',title:'인덱스는 무엇을 바꿀까?',
    text:'실습용 SQLite의 photo 테이블에 직접 질의합니다. 아래 예시를 눌러 편집하고 실행하세요.',
    steps:[
      ['테이블 읽기','필터의 숫자를 바꾸면 어떤 사진이 남을까요?','SELECT * FROM photo ORDER BY id;','SELECT title FROM photo WHERE width >= 640;'],
      ['실행 계획 비교','인덱스를 만들기 전과 후의 SCAN과 SEARCH를 확인하세요.',"EXPLAIN QUERY PLAN SELECT * FROM photo WHERE width = 640;",'CREATE INDEX IF NOT EXISTS by_width ON photo(width);','EXPLAIN QUERY PLAN SELECT * FROM photo WHERE width = 640;'],
      ['롤백 검증','한 번의 실행 안에서 변경하고 되돌립니다.','BEGIN;\nUPDATE photo SET width=800 WHERE id=42;\nSELECT width FROM photo WHERE id=42;\nROLLBACK;\nSELECT width FROM photo WHERE id=42;']
    ]
  },
  http:{
    label:'HTTP',symbol:'link',title:'응답의 본문은 어디로 갔을까?',
    text:'현재 사이트의 예제 파일에만 요청합니다. 명령을 선택한 뒤 요청 보내기를 눌러 보세요.',
    steps:[
      ['조회와 헤더','GET과 HEAD로 받은 본문의 차이를 확인합니다.','GET photo.json','HEAD photo.json'],
      ['조건부 조회','앞서 받은 ETag를 다시 보냅니다. 파일이 그대로라면 서버가 304를 반환할 수 있습니다.','GET photo.json · If-None-Match'],
      ['잘못된 경로','파일이 없을 때 응답 코드와 본문을 읽어 보세요.','GET missing-photo.json']
    ]
  },
  test:{
    label:'테스트 · CI',symbol:'check',title:'내 PC에서만 통과할 때',
    text:'check.sh가 파일의 너비 설정을 읽습니다. 작업 폴더와 Git에 저장된 내용이 같은지 확인하세요.',
    steps:[
      ['입력별 검사','같은 검사를 작업 파일, 인덱스, HEAD에 적용합니다.','./check.sh work','./check.sh index','./check.sh HEAD'],
      ['종합 실습 · CI 실패 재현','초기 예제에서만 진행하세요. 320px만 스테이징됐는지 확인하고 그대로 커밋하세요. 두 번째 검사에 어떤 차이가 생길까요?','git diff --staged','git commit -m "preview 320"','./check.sh work; ./check.sh HEAD','git show HEAD:Preview.java'],
      ['실패 전파','&& 뒤 단계가 실행되는지, || true가 실패를 가리는지 비교하세요.','./check.sh HEAD && echo "다음 단계"','./check.sh HEAD || true; echo $?'],
      ['고친 결과 확인','작업 파일이 640px라면 변경을 담고 다시 커밋합니다. 세 검사가 모두 통과하는지 확인하세요.','git add Preview.java','git commit -m "preview 640"','./check.sh work && ./check.sh index && ./check.sh HEAD','./check.sh HEAD && echo "검사 통과"','git show HEAD:Preview.java']
    ]
  }
};
