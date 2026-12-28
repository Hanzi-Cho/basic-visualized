// A snapshot lists MAX_WIDTH in working tree, index, HEAD order.
// Graph snapshots use short identifiers instead of real commit hashes.
function scene(label, title, body, view, command, output, question) {
  return {label, title, body, view, command, output, question};
}
const ask = (prompt, options, correct, why) => ({ prompt, options, correct, why });
const shared = [640,320,160];

export const lessons = [
  {
    id:'staging', name:'스테이징과 커밋', intro:'파일을 수정하고 커밋하기까지, Git이 변경 사항을 담는 세 공간을 살펴봐요.',
    steps:[
      scene('파일 수정','파일을 수정하면 어디가 바뀔까요?',
        '고양이 사진의 최대 너비를 160px에서 **320px**로 바꿔 저장했어요. 지금은 내 **작업 폴더**에 있는 파일만 바뀐 상태예요.',
        [320,160,160], 'git status --short',' M Preview.java'),
      scene('스테이징','다음 커밋에 담을 내용을 골라요',
        '**git add**는 지금 파일의 내용을 스테이징 영역에 복사해요. 320px가 다음 커밋의 후보가 됐어요. 이전 커밋은 그대로예요.',
        [320,320,160],'git add Preview.java\ngit status --short','M  Preview.java'),
      scene('다시 수정','다시 저장하면 둘 다 바뀔까요?',
        '너비를 **640px**로 고쳤어요. 새로 저장한 파일과 이미 담아 둔 내용이 달라요. 왼쪽 M은 스테이징된 변경, 오른쪽 M은 그 뒤의 수정이에요.',
        shared,'git status --short','MM Preview.java'),
      scene('결과 예측','어떤 값이 커밋될까요?',
        '지금 추가 옵션 없이 일반 커밋을 만들려고 해요. 파일을 다시 담지는 않았어요.',
        shared,'git commit -m "사진 너비 변경"','',
        ask('새 커밋의 최대 너비는?',['160px','320px','640px'],1,'마지막으로 git add를 실행할 때 담아 둔 320px가 기록돼요. 640px는 작업 폴더에만 남아요.')),
      scene('커밋','커밋은 스테이징된 내용을 기록해요',
        '새 커밋이 **320px**를 담았어요. 내 폴더에서는 640px 검사가 통과하지만 이 커밋을 받은 CI에서는 실패해요.',
        [640,320,320],'git show HEAD:Preview.java','int MAX_WIDTH = 320;'),
      scene('수정 반영','빠뜨린 변경까지 반영했어요',
        '작업 폴더의 640px를 **다시 add**한 다음 새 커밋을 만들었어요. 이제 같은 검사로 두 곳 모두 640px를 확인할 수 있어요.',
        [640,640,640],'git add Preview.java\ngit commit -m "너비를 640으로 수정"\ngit show HEAD:Preview.java','int MAX_WIDTH = 640;')
    ],
    practice:ask('160을 320으로 바꾸고 add한 뒤, 다시 160으로 저장했어요. git diff HEAD가 비어 있을 때 일반 커밋에 들어갈 값은?',['160','320','커밋할 수 없음'],1,'작업 폴더와 HEAD가 같아도 인덱스에는 320이 있어요. git diff --staged로 확인할 수 있어요.')
  },
  {
    id:'diff',name:'변경 사항 비교',intro:'같은 파일에서 세 가지 diff 명령이 각각 어느 두 시점을 비교하는지 따라가요.',
    steps:[
      scene('변경 확인','한 파일에 M이 두 개예요',
        '작업 폴더는 640, 스테이징 영역은 320, HEAD는 160이에요. **git status**는 차이가 있는 위치를 알려 줘요.',shared,'git status --short','MM Preview.java'),
      scene('작업 내용','아직 담지 않은 수정만 봐요',
        '**git diff**는 보통 인덱스에서 작업 폴더로 달라진 부분을 보여 줘요. 아래는 바뀐 줄만 추린 결과예요.',shared,'git diff','- int MAX_WIDTH = 320;\n+ int MAX_WIDTH = 640;'),
      scene('결과 예측','다음 커밋만 검토해 볼까요?',
        '커밋에 담길 내용만 따로 보려고 **git diff --staged**를 실행해요.',shared,'git diff --staged','',
        ask('어떤 차이가 보일까요?',['160 → 640','320 → 640','160 → 320'],2,'--staged는 HEAD와 인덱스를 비교해요. 다시 저장한 640은 아직 빠져 있어요.')),
      scene('전체 변경','두 번의 수정을 합쳐서 봐요',
        '**git diff HEAD**는 현재 커밋과 작업 폴더를 비교해요. 중간에 담아 둔 320은 이 비교에 나타나지 않아요.',shared,'git diff HEAD','- int MAX_WIDTH = 160;\n+ int MAX_WIDTH = 640;')
    ],
    practice:ask('커밋에는 160, 인덱스와 작업 폴더에는 320이 있어요. 어떤 명령의 출력이 비어 있을까요?',['git diff','git diff --staged','git diff HEAD'],0,'git diff는 인덱스와 작업 폴더를 비교해요. 둘 다 320이라 출력할 차이가 없어요.')
  },
  {
    id:'branch',name:'브랜치와 HEAD',intro:'커밋에 붙은 이름표를 움직여 보며 새 기능을 독립적으로 개발하는 원리를 배워요.',
    steps:[
      scene('현재 위치','HEAD는 지금 위치를 알려 줘요',
        'A와 B는 저장된 두 커밋이에요. **main**은 B를 가리키고, HEAD는 현재 체크아웃한 main을 가리켜요. 그림의 알파벳은 커밋 ID를 줄인 표기예요.',
        'main','git branch --show-current','main'),
      scene('분기','두 이름이 같은 커밋을 가리켜요',
        '**photo**를 만들고 전환했어요. 아직 커밋을 추가하지 않아 두 브랜치는 모두 B에 있어요.',
        'fork','git switch -c photo',"Switched to a new branch 'photo'"),
      scene('결과 예측','사진 기능을 커밋하면?',
        'photo에서 너비를 고치고 스테이징했어요. 이제 커밋 C를 만들 거예요.',
        'fork','git commit -m "사진 크기 변경"','',ask('어느 브랜치가 C로 이동할까요?',['main만','photo만','두 브랜치 모두'],1,'현재 브랜치인 photo만 새 커밋으로 이동해요. main은 여전히 B를 가리켜요.')),
      scene('새 커밋','작업이 두 갈래로 나뉘었어요',
        '이제 **photo**는 C를 가리켜요. main으로 돌아가면 깨끗한 작업 폴더에는 B 시점의 파일들이 보이게 돼요.',
        'feature','git branch','  main\n* photo'),
      scene('전환','main으로 돌아왔어요',
        'HEAD가 가리키는 브랜치만 main으로 바뀌었어요. C는 여전히 **photo**를 통해 다시 찾아갈 수 있어요.',
        'back','git switch main',"Switched to branch 'main'")
    ],
    practice:ask('main에서 git branch photo만 실행한 뒤 새 커밋을 만들었어요. 이동한 브랜치는?',['photo','둘 다','main'],2,'git branch photo는 브랜치만 만들어요. git switch로 전환하기 전까지는 main에서 작업해요.')
  },
  {
    id:'merge',name:'병합과 충돌',intro:'두 브랜치에서 같은 줄을 수정했을 때 Git이 결정을 요청하는 이유를 확인해요.',
    steps:[
      scene('갈라진 기록','같은 출발점에서 다르게 수정했어요',
        'B에서는 너비가 160이었어요. photo의 C는 **640**으로, main의 D는 **320**으로 같은 줄을 고쳤어요. 현재 브랜치는 main이에요.',
        'split','git branch','* main\n  photo'),
      scene('병합 시도','Git이 병합을 멈췄어요',
        'main에서 photo를 합치려다 충돌했어요. 두 값 중 어느 것이 요구사항에 맞는지는 사람이 정해야 해요.',
        'conflict','git merge photo','CONFLICT (content): Merge conflict in Preview.java'),
      scene('결과 예측','충돌을 어떻게 해결할까요?',
        '코드에서 충돌 표시를 지우고 올바른 너비 640을 남겼어요. 이제 해결된 파일을 Git에 알려 주세요.',
        'conflict','git status --short','UU Preview.java',
        ask('해결 내용을 담는 명령은?',['git add Preview.java','git merge --abort','git diff'],0,'수정 후 add하면 그 파일의 충돌이 해결된 것으로 기록돼요. abort는 병합 시도를 취소할 때 사용해요.')),
      scene('병합 완료','두 부모를 가진 커밋이 생겼어요',
        '모든 충돌을 해결하고 커밋했어요. **M**의 첫 번째 부모는 main의 D, 두 번째 부모는 photo의 C예요. 두 기록을 모두 따라갈 수 있어요.',
        'merged','git add Preview.java\ngit commit -m "사진 너비 병합"','')
    ],
    practice:ask('main이 B에 그대로 있고 photo만 B에서 C로 전진했어요. 기본 fast-forward 병합을 하면?',['항상 충돌한다','main이 C로 이동한다','C가 지워진다'],1,'현재 커밋이 대상의 조상이면 기본 설정에서는 새 병합 커밋 없이 main을 앞으로 옮겨요.')
  },
  {
    id:'rebase',name:'리베이스',intro:'같은 변경 사항을 다른 출발점 위에 다시 적용하면 기록이 어떻게 달라지는지 비교해요.',
    steps:[
      scene('시작점','내 작업의 출발점을 옮겨 볼까요?',
        'photo에서는 C가 사진 너비를 수정했고, main에서는 D가 문서를 고쳤어요. 이번에는 두 변경이 서로 겹치지 않아요.',
        'diverged','git branch','  main\n* photo'),
      scene('다시 적용','C에서 만든 변경을 꺼내요',
        'photo에서 **git rebase main**을 실행하면 B부터 C까지의 변경을 main의 끝인 D 위에 다시 적용해요. 그림은 재생 과정을 단순화한 거예요.',
        'replay','git rebase main',''),
      scene('결과 예측','같은 변경이면 같은 커밋일까요?',
        '원래 C의 부모는 B였어요. 새 커밋의 부모는 D가 돼요.',
        'replay','git log --oneline','',ask('다시 적용한 커밋의 ID는?',['C와 같다','D와 같다','새 ID가 생긴다'],2,'부모 정보가 바뀌면 커밋의 ID도 달라져요. 변경 의도는 같아도 새 커밋 C′예요.')),
      scene('새 기록','기록이 한 줄로 이어져요',
        'main은 D에 있고 photo는 새 커밋 **C′**을 가리켜요. 원래 C는 이 브랜치의 이력에서 빠져요. 팀원이 기반으로 삼은 이력은 재작성 전에 협의하세요.',
        'rebased','git log --oneline --graph','* C′  사진 크기 변경\n* D   문서 수정\n* B   기본 설정\n* A   시작')
    ],
    practice:ask('photo에서 git rebase main을 끝냈어요. main 자체도 최신 photo까지 이동했을까요?',['아니요','네','main이 삭제돼요'],0,'현재 작업 브랜치 photo의 기반을 바꾼 것이에요. main의 참조는 그대로예요.')
  },
  {
    id:'undo',name:'변경 되돌리기',intro:'작업 폴더, 스테이징 영역, 이미 공유한 기록 중 어디를 바꿔야 하는지 판단해요.',
    steps:[
      scene('수정 확인','수정은 남기고 add만 취소할까요?',
        '너비를 640으로 수정해서 담았지만 아직 커밋하고 싶지 않아요. **작업 폴더의 수정은 유지**하려고 해요.',
        [640,640,160],'git status --short','M  Preview.java'),
      scene('담기 취소','인덱스만 원래대로 바꿔요',
        '**restore --staged**는 기본적으로 HEAD의 파일을 인덱스에 가져와요. 작업 폴더의 640은 남아 있으니 다시 담을 수 있어요.',
        [640,160,160],'git restore --staged Preview.java\ngit status --short',' M Preview.java'),
      scene('공유한 기록','이번에는 이미 공유한 커밋이에요',
        '별도의 사례예요. 너비를 잘못 고친 커밋 C를 동료도 받았어요. C의 변경을 상쇄하면서 팀의 이력을 보존하고 싶어요.',
        'mistake','git log --oneline','C  잘못된 너비\nB  기본 설정\nA  시작'),
      scene('결과 예측','기존 커밋을 남겨 주세요',
        '현재 브랜치 끝의 C는 일반 커밋이고 작업 폴더는 깨끗해요.',
        'mistake','git status --short','',
        ask('반대 변경을 새 커밋으로 만들려면?',['git reset --soft HEAD~1','git revert HEAD','git restore --staged .'],1,'revert는 반대 변경을 담은 새 커밋을 만들어요. reset --soft는 현재 브랜치 끝을 옮기고 변경을 스테이징된 채로 남겨요.')),
      scene('복구','기록에 복구 이유도 남아요',
        'C를 남겨 두고 그 변경을 상쇄하는 **R**을 추가했어요. 이 예시에서는 R의 파일 내용이 B와 같고, 기록에는 C와 R이 모두 있어요.',
        'reverted','git revert --no-edit HEAD','[main R] Revert "잘못된 너비"')
    ],
    practice:ask('로컬에서 마지막 커밋만 풀고 해당 변경을 인덱스에 그대로 두려면? 작업 폴더는 깨끗하고 공유 전이에요.',['git revert HEAD','git reset --soft HEAD~1','git diff'],1,'soft reset은 HEAD가 가리키는 현재 브랜치를 이동하고 인덱스와 작업 폴더는 유지해요.')
  }
];
