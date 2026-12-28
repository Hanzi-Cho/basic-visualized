# Basic Visualized

고양이 사진의 너비를 320px로 바꾸고 `git add`를 실행한 뒤 640px로 다시 저장했습니다. 지금 커밋하면 동료는 어느 값을 받을까요?

[강의 시작하기](https://basic-visualized.vercel.app/) · [연습 문제](https://basic-visualized.vercel.app/#/practice) · [명령어 사전](https://basic-visualized.vercel.app/#/reference)

브라우저에서 Git의 상태를 직접 바꾸고 결과를 예측하는 한국어 학습 앱입니다. 실제 저장소에 명령을 실행하지 않습니다.

## Git 기초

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
- [첫 실험](https://basic-visualized.vercel.app/#/git/staging/3)에서 **직접 실험**을 누르고 그대로 커밋해 봅니다. 두 검사 결과가 갈리면 add와 commit을 조합해 둘 다 통과시켜 보세요.
- 수업별 예측과 별도의 연습 문제로 복습합니다. 마지막 장면만 방문해도 문제 해결로 기록되지 않습니다.
- 진도와 테마는 브라우저에 저장합니다. 저장이 차단되면 현재 탭에서만 유지됩니다. 공유 링크에는 장면 위치만 들어갑니다.

시뮬레이션은 추적 중인 파일 한 개와 일반 커밋을 가정합니다. 명령 출력은 핵심만 발췌했고 그래프의 문자 ID는 설명용입니다. 자세한 동작은 [Git 공식 문서](https://git-scm.com/docs)를 확인하세요.

## 로컬 실행과 검사

별도 빌드 단계가 없습니다. 저장소 루트에서 정적 서버를 실행하고 [localhost:8080](http://localhost:8080)을 엽니다.

```sh
python3 -m http.server 8080 --directory public --bind 127.0.0.1
```

Node.js 22.18 이상과 Git이 설치된 환경에서 다음 명령으로 수업 데이터와 임시 저장소의 실제 Git 동작을 비교합니다.

```sh
node --test tests/git.test.mjs
```

## 수업 편집

[강의 구현 가이드 · 스테이징 반례, 두 가지 복구와 실제 Git 비교](docs/implementation-guide.md)

| 파일 | 내용 |
| --- | --- |
| `public/course.js` | 수업 순서, 장면, 명령, 해설과 문제 |
| `public/art.js` | 각 공간의 SVG와 커밋 그래프 |
| `public/lab.js` | 파일 상태 전환과 직접 실험 |
| `public/dictionary.js` | 검색용 명령어와 수업 연결 |
| `public/app.js` | 장면 이동, 재생, 진도와 퀴즈 |
| `public/style.css` | 테마, 반응형 화면과 모션 |

Vercel의 정적 배포 디렉터리는 `public`입니다. 오류 제보에는 강의 링크, 선택한 명령, 기대값과 실제 화면의 차이를 남겨 주세요. 개인 저장소 정보와 인증 정보는 제외해 주세요.

[OS Visualized](https://os-visualized.vercel.app/)와 [온디바이스 AI 들여다보기](https://hanzi-cho.github.io/ondevice-ai-visualized/)의 단계별 학습 방식에서 영감을 받았습니다. 일러스트와 수업 예제는 이 프로젝트를 위해 만들었습니다. [Pretendard](https://github.com/orioncactus/pretendard) 1.3.9를 [SIL Open Font License](public/Pretendard-LICENSE.txt)에 따라 사용합니다.
