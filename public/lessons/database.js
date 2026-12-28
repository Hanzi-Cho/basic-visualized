export default `
index B-tree 인덱스
paper 조회 조건|branch 인덱스|db 테이블
id = 42|사진 테이블에서 id 하나를 찾고 있어요. id에 정렬된 B-tree 인덱스가 있고 실행 계획이 이 경로를 선택했어요.|SELECT title FROM photo WHERE id = 42;
범위 좁히기|내부 노드의 경계값으로 탐색할 페이지를 좁히고 리프에서 해당 행의 위치를 찾아요.|1…30 / 31…60 / 61…90
id만 있는 인덱스로 title까지 읽으려면?|항상 인덱스로 끝남|모든 행을 정렬
행 조회|테이블도 조회|인덱스에 없는 title 값은 실제 행에서 읽어요. 인덱스는 저장 공간과 쓰기 비용도 들어요.|Index Scan → row 42
테이블 대부분이 조건에 맞으면 플래너는 어떻게 할 수 있나요?|대부분 일치|비용 비교|순차 스캔 가능|순차 스캔 선택 가능|인덱스 강제 사용|많은 행을 따로 찾아가는 비용이 크면 한 번에 읽는 계획이 더 저렴할 수 있어요.

transaction 트랜잭션과 롤백
db 앨범|paper 사진|switch 트랜잭션
사진 수 +1|앨범의 개수를 올리고 사진을 추가하는 두 작업을 하나의 PostgreSQL 트랜잭션에 넣어요.|BEGIN;~UPDATE album SET n=n+1 WHERE id=1;
추가 실패|중복 키로 INSERT가 실패했어요. 아직 COMMIT을 실행하지 않았어요.|INSERT INTO photo VALUES (42);
ROLLBACK하면 앞선 개수 변경은?|그대로 반영|두 번 증가
전체 취소|변경 취소|두 작업이 원자적으로 묶여 있어 커밋 전 변경을 함께 취소할 수 있어요.|ROLLBACK;
첫 UPDATE를 이미 별도 커밋한 뒤 다음 트랜잭션이 실패했다면?|개수 커밋|추가 실패|개수만 증가|이전 변경 유지|이전 변경도 취소|롤백 범위는 현재 트랜잭션이에요. 관련된 데이터의 일관성을 지키려면 경계를 먼저 정해요.

isolation 격리 수준과 스냅샷
user 세션 A|db 세션 B의 변경|user A의 재조회
첫 조회 10|PostgreSQL의 READ COMMITTED에서 A가 같은 행을 두 번 읽어요. A는 직접 수정하지 않아요.|BEGIN; SELECT n FROM album;
B가 11 커밋|첫 번째 조회가 끝난 뒤 B가 11로 바꾸고 커밋했어요. 두 번째 조회가 이제 시작돼요.|UPDATE album SET n=11; COMMIT;
A의 두 번째 SELECT 결과는?|10|대기
11 조회|11|READ COMMITTED는 각 문장 시작 시점에 커밋된 데이터를 봐요. 같은 트랜잭션에서도 두 문장의 결과가 다를 수 있어요.|SELECT n FROM album;
A가 처음부터 REPEATABLE READ로 같은 순서를 실행하면?|첫 조회 10|11 커밋|이전 스냅샷|10|11|첫 조회에 사용한 트랜잭션 스냅샷을 계속 봐요. 이 실험에서는 A가 읽기만 해요.

locks 행 잠금과 대기
user 세션 A|lock 행 42|user 세션 B
수정 중|세션 A가 행 42를 수정하고 아직 커밋하지 않았어요.|BEGIN; UPDATE photo SET n=1 WHERE id=42;
잠금 보유|B도 같은 행을 수정하려고 해요. PostgreSQL의 기본 READ COMMITTED와 일반 UPDATE를 가정해요.|UPDATE photo SET n=2 WHERE id=42;
A가 끝나기 전에 B는?|즉시 덮어씀|무조건 교착
대기|잠금 해제를 기다림|먼저 끝나는 트랜잭션에 따라 대상 행을 다시 검사해요. 한쪽만 기다리는 상태는 교착 상태와 달라요.|A → COMMIT
B가 별도 잠금 없이 일반 SELECT를 한다면?|미커밋 변경|쓰기 잠금|이전 값 읽기|커밋된 행 조회|항상 쓰기 종료까지 대기|일반 SELECT는 이 행의 쓰기 잠금 때문에 막히지 않고 자기 스냅샷에서 보이는 버전을 읽어요.
`;
