# 어떤 파일이 커밋될까? 스테이징 실험 구현 가이드

[첫 실험](https://basic-visualized.vercel.app/#/git/staging/3)에서 **작업 파일과 마지막 커밋이 모두 640px인데 다음 커밋에 320px가 들어갈 수 있을까?** 이 한 장면으로 저장, 스테이징, 커밋의 차이를 확인할 수 있다.

[검토 기준 0cba520](https://github.com/Hanzi-Cho/basic-visualized/commit/0cba5205dc642f0e4bcbd829da10da6a9a27b643)에는 Git 6강 28단계, 예측, 별도 연습과 사전이 있다. [1강 연습](../public/course.js)에도 160 → 320 → 160 문제가 있다. 기존 문제를 푼 뒤 그대로 조작하고 복구하는 방법을 제안한다.

범위는 충돌·필터가 없는 추적 파일 `Preview.java` 한 개와 경로 또는 `-a` 옵션 없이 실행하는 일반 커밋이다. 상태 표기는 **[작업 폴더, 인덱스, HEAD]** 순서다.

## 1. 보이는 검사와 성공 판정을 맞춘다

[실험실](../public/lab.js)의 `laboratory`는 세 공간이 모두 640일 때 성공을 표시하지만, 하단 검사에는 작업 파일과 커밋만 나온다. [장면 제어](../public/app.js)에서 ‘직접 실험’을 열고 다음 순서로 확인한다.

| 누른 버튼 | 세 공간 | 화면에서 확인할 점 |
| --- | --- | --- |
| 1강 3단계에서 실험 시작 | 640 · 320 · 160 | 지금 커밋할 값은 320 |
| commit | 640 · 320 · 320 | 작업 폴더의 640이 남는다 |
| add → commit | 640 · 640 · 640 | 성공 |
| 320px → add → 640px | 640 · 320 · 640 | 현재 두 검사는 모두 통과하지만 성공 문구는 사라진다 |
| restore --staged | 640 · 640 · 640 | 작업 파일을 유지하며 인덱스를 HEAD와 맞춘다 |

**구현 제안** · 목표 문구에 ‘세 공간 모두 640px’를 명시한다. 아래 `goal`에서 나온 세 판정으로 상태 줄과 최종 성공을 함께 그린다. 세 칸에 이름과 값을 쓰고 실패 원인을 텍스트로 남긴다. README의 ‘두 검사’도 함께 고친다.

> 인덱스에는 320px가 남아 있어요. 지금 커밋하면 320px가 기록돼요. 작업 파일을 유지한 채 스테이징만 취소해 보세요.

첫 질문은 “지금 일반 커밋을 만들면 어떤 너비가 기록될까요?”로 쓴다. 저장과 커밋 뒤에 원격 공유나 동료가 가져오는 과정은 별도로 설명한다.

### 실행 예제

저장소 루트에서 Node.js 22.18 이상으로 실행한다. 아래 코드를 루트의 임시 `.mjs` 파일에 넣어 실행하거나 `node --input-type=module`의 표준 입력으로 전달한다. 상태 전환은 앱 코드를 그대로 부르고 `goal`만 제안한 판정이다.

~~~js
import assert from 'node:assert/strict'
import { transition, status } from './public/lab.js'

const goal = values => {
  const checks = values.map(n => n === 640)
  return { checks, success: checks.every(Boolean) }
}

const start = [640, 640, 640]
const middle = [320, 'add', 640].reduce(transition, start)
assert.deepEqual(middle, [640, 320, 640])
assert.equal(status(middle), 'MM Preview.java')
assert.deepEqual(goal(middle), { checks: [true, false, true], success: false })
assert.deepEqual(transition(middle, 'commit'), [640, 320, 320])
for (const command of ['unstage', 'add']) {
  const result = transition(middle, command)
  assert.deepEqual(result, start)
  assert.equal(status(result), '')
  assert.equal(goal(result).success, true)
}
console.log('두 복구 경로와 커밋 결과 확인')
~~~

## 2. 같은 결과를 내는 두 명령을 한 조건만 바꿔 비교한다

[CPU·NPU 배치 실험](https://hanzi-cho.github.io/ondevice-ai-visualized/#/cpu-npu/3)에서는 비용 하나를 바꾸면 선택이 바뀐다. 여기서는 인덱스와 작업 파일을 고정하고 **HEAD만** 바꾼다. 각 열은 같은 시작 상태에서 따로 실행한다.

| 시작 | `git add Preview.java` | `git restore --staged Preview.java` |
| --- | --- | --- |
| 640 · 320 · 640 | 640 · 640 · 640 | 640 · 640 · 640 |
| 640 · 320 · 160 | 640 · 640 · 160 | 640 · 160 · 160 |

[그림](../public/art.js)에는 add일 때 작업 폴더 → 인덱스, restore --staged일 때 HEAD → 인덱스만 강조한다. [앱](../public/app.js)의 `animateChange`에서 이전 상태와 `transition`의 결과를 사용한다. 모션을 끄거나 건너뛰어도 같은 세 숫자가 남아야 한다.

[OS Visualized의 I/O 요청](https://os-visualized.vercel.app/#/io-request/1)처럼 한 파일을 유지한다. 기존 연습 문제에서 틀렸을 때는 답을 설명한 뒤 `[160, 320, 160]`으로 실험을 열고 원래 문제로 돌아올 수 있게 한다. 복습에서 숫자만 기억했는지 확인하려면 두 번째 행으로 다시 묻는다.

## 3. 증상에서 출발해 실제 Git으로 확인한다

[디버깅 체크리스트](https://insid2embedded.com/mcu-debugging-checklist-guide/)의 관측 순서를 적용한다. ‘변경 없음’을 봤다면 **무엇과 무엇을 비교했는지** 먼저 밝힌다. 아래는 `[640, 320, 640]` 한 상태의 관측값이다.

| 확인 명령 | 관측값 | 해석 |
| --- | --- | --- |
| `git status --short` | `MM Preview.java` | 스테이징한 뒤 다시 수정했다 |
| `git diff HEAD` | 출력 없음 | HEAD와 작업 파일은 같다 |
| `git diff --staged` | 640 → 320 | HEAD에서 인덱스로 바뀐 내용 |
| `git diff` | 320 → 640 | 인덱스에서 작업 파일로 바뀐 내용 |

[기존 테스트](../tests/git.test.mjs)는 이 상태를 이미 지나간다. 임시 저장소의 반복문에 아래 줄을 추가하면 세 번째 비교도 검사할 수 있다. 실제 학습자의 저장소는 건드리지 않는다.

~~~js
assert.equal(Boolean(git('diff', 'HEAD', '--', file)), values[0] !== values[2])
~~~

다음 검증 범위는 4·5강의 그래프다. 같은 줄을 다르게 바꾼 두 브랜치의 충돌을 해결하고 병합 커밋에 부모가 둘인지 확인한다. 리베이스 예제에서는 `main`이 D를 유지하고 `photo`의 새 커밋 부모가 D인지 확인한다. `git rev-list --parents -n 1 HEAD`와 `git rev-parse` 결과로 관계를 검증한다. 예시 문자 ID나 SVG 문자열은 비교 기준으로 삼지 않는다.

[Git diff](https://git-scm.com/docs/git-diff) · [Git commit](https://git-scm.com/docs/git-commit) · [Git restore](https://git-scm.com/docs/git-restore)

## 4. 브랜치 이름과 커밋을 따로 움직인다

[포인터 입문 글](https://insid2embedded.com/c-pointer-basics-note/)에서 값과 그 값을 가리키는 대상을 나눠 그리는 방식을 가져온다. Git의 참조를 메모리 주소로 가르치지 않는다. 아래는 브랜치에 연결된 HEAD 예시다.

[3강 분기](https://basic-visualized.vercel.app/#/git/branch/2)에서 `public/art.js`의 `fork` 그림을 멈춘다. `main`과 `photo`가 모두 B를 가리킬 때 “다음 커밋에 따라 움직일 이름표는 무엇일까요?”라고 묻는다.

1. `git symbolic-ref --short HEAD`로 현재 브랜치가 `photo`임을 확인한다. `git rev-parse main photo`는 같은 커밋 ID를 두 번 보여 준다.
2. `feature`로 갈 때 C를 그리고 `photo`만 B에서 C로 옮긴다. HEAD는 계속 `photo`를 가리킨다.
3. `back`에서는 두 브랜치의 끝을 고정하고 HEAD를 `main`으로 옮긴다. 깨끗한 작업 폴더의 파일도 B의 내용으로 바뀐다는 설명을 붙인다.

**확인** · 그림을 꺼도 현재 브랜치와 각 브랜치의 끝을 텍스트로 읽을 수 있어야 한다. [Git symbolic-ref](https://git-scm.com/docs/git-symbolic-ref)
