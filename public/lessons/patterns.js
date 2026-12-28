export default `
strategy Strategy · 계산법 바꾸기
paper 원본|switch 정책 선택|phone 표시
200px|원본이 200이고 목표는 320이에요. 단순히 상한 숫자만 바뀐다면 함수 인자로 충분해요.|width(200, 320)
상한 축소|이번에는 상한까지만 줄이거나 항상 지정 폭으로 만드는 두 계산법이 있어요. 현재는 축소 전략을 선택했어요.|val fit = { w: Int -> minOf(w, 320) }
축소 전략을 적용한 결과는?|320px|520px
200px|200px|입력보다 작은 상한일 때만 줄여요. Strategy는 교체 가능한 계산법을 분리해요. Kotlin에서는 함수도 전략이 될 수 있어요.|fit(200)
항상 지정 폭을 반환하는 전략으로 바꾸면?|200px|폭 고정|320px|320px|200px|계산법만 갈아 끼워도 호출부는 그대로 유지돼요.

factory Factory · 생성 책임
paper 요청|gear 생성 함수|box 인코더
png|파일 확장자마다 인코더 생성에 필요한 설정이 달라요. 선택과 생성을 한 곳에 모아요.|val encoder = makeEncoder("png")
형식 선택|호출자는 공통 Encoder 계약으로 결과를 사용해요. 여기서는 간단한 팩토리 함수를 써요.|when (type) {~  "png" -> PngEncoder()~  else -> JpegEncoder()~}
이 함수가 돌려주는 객체는?|JpegEncoder|파일 경로
PngEncoder|PngEncoder|생성을 맡긴 덕분에 호출부는 생성자 인자를 몰라도 돼요. 하위 클래스가 생성 메서드를 재정의하는 Factory Method와 구분해요.|encoder.encode(photo)
현재 코드에 webp를 전달하면?|webp|기본 분기|JpegEncoder|JPEG 선택|자동 WebP 지원|else 분기는 모든 미등록 형식을 JPEG로 처리해요. 잘못된 요청을 명시적으로 거절할지도 결정해야 해요.

observer Observer · 변경 알림
box 사진 저장소|branch 구독자 목록|phone 화면
새 사진 1장|목록과 상세가 각각 동일한 발행자를 관찰해요. 알림은 등록된 대상에 한 번씩 전달한다고 가정해요.|subscribe(list)~subscribe(detail)
상세 해제|상세 화면이 닫혀 구독을 해제했어요. 발행자는 남은 구독자를 순회해요.|unsubscribe(detail)~publish(photo)
지금 알림을 받는 대상은?|두 화면|상세만
목록 갱신|목록만|발행자는 화면의 구체적인 구현을 몰라도 변경을 알릴 수 있어요. 등록과 해제 시점은 수신자가 관리해야 해요.|list.onPhoto(photo)
닫힌 상세 화면의 구독을 해제하지 않았다면?|새 사진|구독자 2개|두 곳에 전달|상세도 수신|자동 해제|이 발행자는 화면 생명주기를 몰라요. 콜백이 참조를 붙잡거나 불필요한 일을 할 수 있어요.

adapter Adapter · 단위와 계약
car 차량 데이터|gear 변환기|phone 화면 계약
10 m/s|차량 모듈은 초당 미터를 반환하고 화면은 시간당 킬로미터를 요구해요.|source.metersPerSecond()
× 3.6|어댑터가 기존 인터페이스를 감싸고 화면이 원하는 계약을 제공해요. 원본 객체는 그대로 둬요.|override fun kmh() = source.mps() * 3.6
화면에 전달할 값은?|10|3.6
36 km/h|36|단위의 차이는 경계 한 곳에서 처리해요. 화면은 어댑터 안에서 어떤 API를 쓰는지 몰라도 돼요.|view.show(adapter.kmh())
이미 km/h를 받는 화면이 다시 3.6을 곱하면?|10 m/s|36 km/h|129.6 표시|129.6|36|변환 책임이 중복됐어요. 값과 단위를 타입 또는 이름에 명확히 남겨요.

state State · 상태별 동작
phone 재생 버튼|switch 현재 상태|gear 다음 상태
클릭|한 버튼으로 재생과 일시 정지를 전환해요. 현재 상태에 따라 같은 이벤트도 다르게 처리돼요.|player.toggle()
Playing|현재 상태 객체가 이벤트를 처리하고 다음 상태를 돌려줘요. 재생 중에는 일시 정지로 전환해요.|Playing.toggle() → Paused
이후 플레이어의 상태는?|재생 유지|처음으로 이동
Paused|일시 정지|State 패턴은 상태별 행동과 전환을 묶어요. 단순한 두 상태만 있다면 enum과 분기문으로도 충분해요.|state = state.toggle()
일시 정지 상태에서 다시 누르면?|클릭|Paused|Playing|재생|일시 정지 유지|같은 이벤트라도 출발 상태가 다르면 결과가 달라져요. Strategy의 선택 기준과 비교해 보세요.
`;
