export const dictionary = [
 ['staging','git status --short','왼쪽 칸은 인덱스와 HEAD, 오른쪽 칸은 작업 폴더와 인덱스의 차이를 표시해요. MM은 양쪽이 모두 바뀐 경우예요.'],
 ['staging','git add Preview.java','실행할 때의 파일 내용을 인덱스에 담아요. 그 뒤에 수정한 내용은 다시 담아야 해요.'],
 ['staging','git commit -m "사진 수정"','인덱스의 스냅샷으로 새 커밋을 만들어요. -m 뒤에 변경 이유를 적어요.'],
 ['staging','git show HEAD:Preview.java','현재 커밋에 담긴 파일 원문을 확인해요. HEAD 대신 브랜치 이름도 사용할 수 있어요.'],
 ['diff','git diff','일반적인 추적 파일에서 인덱스와 작업 폴더를 비교해요. 아직 담지 않은 변경이 보여요.'],
 ['diff','git diff --staged','현재 커밋과 인덱스를 비교해요. git diff --cached도 같은 동작이에요.'],
 ['diff','git diff HEAD','현재 커밋과 작업 폴더의 추적 파일을 비교해요. 인덱스에만 남은 변경은 보이지 않을 수 있어요.'],
 ['branch','git branch','로컬 브랜치 목록을 봐요. 현재 브랜치 옆에는 별표가 붙어요.'],
 ['branch','git switch -c photo','현재 위치에서 새 photo 브랜치를 만들고 바로 전환해요.'],
 ['branch','git switch main','이미 존재하는 main 브랜치로 전환해요. 덮어쓸 위험이 있는 로컬 변경이 있으면 전환이 거부될 수 있어요.'],
 ['branch','git log --oneline --graph','현재 위치에서 도달할 수 있는 커밋과 부모 관계를 간략히 봐요. --all을 붙이면 다른 참조도 포함해요.'],
 ['merge','git merge photo','현재 브랜치에 photo의 변경을 합쳐요. 기록에 따라 앞으로 이동하거나 병합 커밋을 만들 수 있어요.'],
 ['merge','git merge --abort','진행 중인 병합을 취소하고 병합 전 상태로 돌아가려고 시도해요. 작업 중인 변경은 병합 전에 보관해 두세요.'],
 ['rebase','git rebase main','현재 브랜치의 고유한 변경을 main 위에 다시 적용해요. 공유한 이력의 재작성은 팀과 협의하세요.'],
 ['undo','git restore --staged Preview.java','기본적으로 HEAD의 내용을 인덱스에 복원해요. 작업 폴더의 수정은 남아요.'],
 ['undo','git reset --soft HEAD~1','현재 브랜치를 첫 번째 부모 쪽으로 한 커밋 이동해요. 작업 폴더와 인덱스의 내용은 유지해요.'],
 ['undo','git revert HEAD','일반 커밋의 변경을 상쇄하는 새 커밋을 만들어요. 충돌이 생기면 직접 해결해야 해요.']
];
