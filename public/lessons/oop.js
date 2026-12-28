export default `
identity 객체와 참조
phone 목록|box 설정 객체|phone 상세
참조 A|목록과 상세 화면이 사진 설정을 받아요. 변수는 달라도 같은 인스턴스를 가리킬 수 있어요.|val list = Config(320)~val detail = list
A.width = 640|상세 화면에서 객체 안의 값을 바꿔요. val은 참조를 다른 객체에 다시 대입하지 못하게 해요.|detail.width = 640
목록에서 같은 객체의 폭을 읽으면?|320|컴파일 오류
같은 A|640|객체가 하나여서 두 화면이 모두 새 값을 읽어요. 값이 같은지와 동일한 인스턴스인지는 다른 질문이에요.|list === detail  // true
Int 하나를 갖는 데이터 클래스를 copy해서 상세만 수정했다면 목록은?|참조 A|A.width = 320|별도 B|320 유지|640으로 변경|복사한 설정은 다른 객체예요. 단, copy는 내부의 가변 객체까지 깊이 복사하지 않아요.

encapsulation 캡슐화와 불변식
user 호출자|lock 생성자|box Width
-10 전달|어느 화면에서든 너비는 항상 양수여야 해요. 각 화면이 검사를 깜빡할 수 있어요.|Width(-10)
양수 검사|값을 소유하는 객체의 생성자에서 규칙을 지켜요. 생성된 뒤에는 읽기만 허용해요.|class Width(val px: Int) {~  init { require(px > 0) }~}
음수로 생성을 시도한 결과는?|자동으로 0|음수 객체 생성
생성 거부|예외 발생|require가 거짓이면 IllegalArgumentException이 발생해요. 잘못된 상태가 다른 객체로 넘어가지 않아요.|require(-10 > 0)
같은 규칙에 1을 넣으면?|1 전달|양수 확인|객체 생성|허용|거절|규칙이 0보다 큰 값이므로 양의 정수 중 가장 작은 1도 유효해요.

dispatch 상속과 다형성
paper 선언 타입|box 실제 객체|gear 실행 메서드
Preview|부모 타입의 변수에 자식 객체를 담아요. 부모의 render는 open이고 자식이 override했어요.|val p: Preview = CatPreview()
CatPreview|컴파일러는 선언된 타입으로 호출 가능 여부를 확인해요. 실행할 때는 객체가 재정의한 구현을 찾아요.|p.render()
어느 render가 실행될까요?|부모 구현만|두 구현이 항상 실행
자식 구현|CatPreview의 구현|재정의된 인스턴스 메서드는 실제 수신 객체에 따라 선택돼요. 같은 이름의 다른 인자 목록을 만드는 오버로딩과 구분하세요.|override fun render() = "cat"
CatPreview가 render를 재정의하지 않는다면?|Preview|CatPreview|상속된 동작|부모 구현|호출 불가|구현이 있는 부모 메서드를 그대로 상속받아 사용할 수 있어요.

composition 조합과 위임
phone 화면|box 미리보기|gear 크기 정책
절약 모드|크기와 포맷은 서로 독립적으로 변해요. 모든 조합을 하위 클래스로 만들면 종류가 늘어나요.|Preview(resizer, encoder)
역할 분리|미리보기 객체가 크기 계산을 다른 객체에 맡겨요. 화면은 알고리즘 종류를 몰라도 돼요.|encoder.encode(resizer.resize(image))
크기 규칙만 바꾸려면 무엇을 교체할까요?|화면 전체|인코더
Resizer|크기 계산 객체|조합은 한 객체가 다른 객체를 보유하고 호출하는 관계예요. 계약이 유지되면 이 부분만 바꿀 수 있어요.|Preview(FitWidth(320), jpeg)
포맷만 PNG로 바뀌면?|일반 모드|크기 유지|인코더 변경|Encoder 교체|Resizer 교체|서로 다른 변경 이유를 가진 역할을 분리한 효과예요.

solid SOLID와 변경 범위
paper 요구 변경|switch 인터페이스|box 구현체
저장 형식 추가|화면 표시와 파일 저장을 다른 책임으로 나눠요. 단일 책임 원칙은 바뀌는 이유가 같은지 묻는 기준이에요.|class Export(private val writer: Writer)
Writer|내보내기 로직은 구체적인 JPEG 클래스 대신 작은 쓰기 계약에 의존해요. 새 형식은 구현체로 더해요.|interface Writer { fun write(photo: Photo) }
PNG를 추가할 때 기존 내보내기 로직을 유지하는 설계는?|모든 화면에 형식 분기|JPEG 코드에 UI 추가
PngWriter|Writer 구현 추가|변경을 새 구현으로 흡수하는 개방·폐쇄 원칙과 상위 정책이 추상에 의존하는 의존 역전 원칙을 함께 적용했어요.|Export(PngWriter())
읽기 전용 구현이 쓰기 성공을 약속한 계약을 거부한다면?|읽기 전용|계약 위반|역할 분리|읽기와 쓰기 분리|무조건 상속|약속한 동작을 대체하지 못하면 리스코프 치환 원칙을 어겨요. 인터페이스 분리 원칙에 따라 필요한 역할만 제공하세요.
`;
