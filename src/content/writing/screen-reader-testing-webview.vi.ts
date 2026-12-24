import { b, type ArticleText } from "./types";

export const screenReaderTestingWebviewVi: ArticleText = {
  title: "Kiểm thử WebView với TalkBack và VoiceOver: những điều làm mình bất ngờ",
  description:
    "Mình đã dành vài tuần để một cổng thông tin web chạy được với screen reader. Lúc đầu mình nghĩ đơn giản là \"một trang web, kiểm thử hai lần\". Hoá ra đó là hai bài toán khác nhau.",
  blocks: [
    { type: "paragraph", content: ["Mình đã dành vài tuần để một cổng thông tin web chạy được với screen reader. Cổng này không chạy trên trình duyệt mà nằm trong WebView của một ứng dụng di động dành cho người khiếm thị và người nhìn kém, nên nó phải dùng được với cả VoiceOver trên iPhone lẫn TalkBack trên Android."] },
    { type: "paragraph", content: ["Lúc đầu mình nghĩ đơn giản là \"một trang web, kiểm thử hai lần\". Hoá ra đó là hai bài toán khác nhau. Dưới đây là những gì mình rút ra."] },
    { type: "heading", level: 2, text: "1. Thu gọn checklist, và ghi lại lý do" },
    { type: "paragraph", content: ["Team mình bắt đầu với một checklist 28 mục cho trang web hiển thị trong app có screen reader. Chạy đủ cả 28 mục thì phí thời gian, nên mình đối chiếu từng mục với sản phẩm thật rồi chia thành bốn nhóm:"] },
    {
      type: "table",
      caption: "Cách chia 28 mục của checklist thành bốn nhóm",
      headers: ["Nhóm", "Số mục", "Ví dụ và lý do"],
      rows: [
        [["Ngoài phạm vi"], ["3"], ["Giọng đọc và phát âm. VoiceOver và TalkBack dùng giọng của hệ thống, còn bản chạy thật chỉ có một ngôn ngữ."]],
        [["Không áp dụng"], ["2"], ["Hộp thoại đè lên trang. Cổng này không có popup."]],
        [["Bỏ"], ["3"], ["\"Chạm hai lần bằng hai ngón để phát\" (chạm hai lần như bình thường đã dùng được), và hỗ trợ cỡ chữ lớn (cổng có phần chỉnh cỡ chữ riêng)."]],
        [["Áp dụng"], ["20"], ["Mỗi mục có người phụ trách (phía app hoặc phía web), hạn hoàn thành và kết quả kiểm thử."]],
      ],
    },
    { type: "paragraph", content: ["Thói quen có ích nhất là ghi lại vì sao một mục bị bỏ. Về sau, câu \"cái này team mình chủ động quyết định\" đáng giá hơn nhiều so với việc lặng lẽ bỏ qua."] },
    { type: "heading", level: 2, text: "2. Hai nền tảng đặt focus khác nhau" },
    { type: "paragraph", content: ["Đây là điều làm mình bất ngờ nhất. Cùng một trang nhưng mỗi máy xử lý một kiểu:"] },
    {
      type: "list",
      items: [
        [b("iPhone:"), " VoiceOver đặt focus thẳng vào đoạn chữ, đúng một chỗ."],
        [b("Android:"), " TalkBack thường đặt focus vào khung bao quanh phần tử trước. Nó còn có thể focus vào khung WebView bên ngoài, điều mà trên iPhone không xảy ra."],
      ],
    },
    { type: "paragraph", content: ["Vì vậy, một bản sửa trông ổn trên máy này vẫn có thể để lại một điểm dừng im lặng hoặc thừa một điểm dừng trên máy kia. Từ đó mình không còn coi việc đạt trên một nền tảng là bằng chứng cho nền tảng còn lại."] },
    { type: "heading", level: 2, text: "3. Ba vấn đề và cách xử lý" },
    { type: "paragraph", content: [b("Điều người dùng nghe đầu tiên."), " Trang nên mở ra ở một thao tác rõ ràng (\"Đọc màn hình này\"), không phải ở header hay nút quay lại. Trên iPhone, đôi khi VoiceOver lại dừng ở những mục khác trước."] },
    { type: "paragraph", content: ["Cách sửa là một \"cổng focus\" ngắn. Ngay sau khi trang tải xong, các vùng còn lại được đánh dấu inert và aria-hidden trong chốc lát. Khoảng 400 ms sau thì mở lại, rồi tạo lại header và nút quay lại."] },
    { type: "paragraph", content: ["Thời gian ở đây rất quan trọng. VoiceOver giữ nguyên thứ tự vuốt mà nó dựng lên ở lần đặt focus đầu tiên. Cổng dài hơn (800 ms) thì mở quá muộn, khiến nút Quay lại không bao giờ được đưa vào thứ tự vuốt. Khoảng an toàn khá hẹp và mình mới thử trên một chiếc iPhone, nên mình xem đây là một giới hạn đã biết, chưa phải vấn đề đã giải quyết xong."] },
    { type: "paragraph", content: [b("Một khung hình im lặng."), " Bấm một nút trên một màn hình xong, screen reader không đọc gì cả. Nguyên nhân nằm ở chính trang của team mình: cứ đổi route là nó dựng lại toàn bộ giao diện. Giữ nguyên giao diện khi chỉ đổi tháng là hết lỗi."] },
    { type: "paragraph", content: [b("Lỗi form trên Android."), " Lỗi ở ô đang được focus không được đọc lên. Giữ focus trong ô và thông báo lỗi bằng một thông báo assertive mới thì xử lý được, kể cả khi người dùng bấm phím hành động trên bàn phím."] },
    { type: "paragraph", content: ["Vẫn còn một trường hợp chưa được. Nếu người dùng chạm ngón tay vào nút Lưu trong khi con trỏ còn nằm trong ô nhập, lỗi có hiện ra nhưng TalkBack không đọc. Mình đã thử bốn cách sửa, không kiểm chứng được cách nào nên gỡ hết. Thà phát hành kèm một giới hạn có ghi chép còn hơn một đoạn chữa cháy mà mình không chứng minh được là đúng."] },
    { type: "heading", level: 2, text: "4. Văn bản rất dài: 25.000 ký tự" },
    { type: "paragraph", content: ["Một thông báo rất dài (khoảng 25.000 ký tự) không hề được đọc trên Android. Người dùng chỉ thấy báo lỗi."] },
    { type: "paragraph", content: ["Dịch vụ đọc thành tiếng giới hạn số câu trong mỗi lần gọi và thời lượng của mỗi đoạn. Trang của team mình lại gửi đi quá nhiều \"câu\" tí hon, vì mỗi lần xuống dòng được tính là một câu."] },
    { type: "paragraph", content: ["Những cách có tác dụng:"] },
    {
      type: "list",
      items: [
        ["Không coi xuống dòng là hết câu nữa."],
        ["Gộp chữ thành các đoạn khoảng 1.000 ký tự. Đoạn đầu để ngắn (200–300 ký tự) cho tiếng phát ra sớm."],
        ["Chuẩn bị đoạn kế tiếp trong lúc đoạn hiện tại đang phát. Trước khi sửa, team mình đo được 6–7 giây im lặng giữa các đoạn."],
        ["Thêm một quãng nghỉ ngắn ở chỗ xuống dòng, và giữ dấu đóng ngoặc đi cùng câu của nó để không bị đọc thành tên ký hiệu."],
      ],
    },
    { type: "paragraph", content: ["Một thông báo thử nghiệm giảm từ hàng nghìn mảnh vụn xuống còn 27 đoạn. Một trang điều khoản dài giảm từ khoảng 107 đoạn xuống khoảng 11. Mình kiểm thử lại trong app và nó đọc đúng."] },
    { type: "heading", level: 2, text: "5. Kiểm thử bằng dữ liệu thật" },
    { type: "paragraph", content: ["Dữ liệu mẫu che mất vấn đề. Kiểm tra 20 màn hình bằng dữ liệu thật thì lộ ra ba chuyện:"] },
    {
      type: "list",
      items: [
        ["Những trường hợp \"không có dữ liệu\" mà dữ liệu mẫu chưa bao giờ cho thấy."],
        ["Số thứ tự trong menu bị nhảy cóc khi một số mục được ẩn đi."],
        ["Dòng báo hết màn hình nằm ở vị trí khác nhau giữa các trang."],
      ],
    },
    { type: "paragraph", content: ["Với menu, mình đánh số theo đúng những mục đang hiển thị và cho đọc cả tổng số (\"Có 5 mục menu\"). Nhờ vậy, người nghe hiểu được màn hình chỉ bằng tai."] },
    { type: "heading", level: 2, text: "6. Nếu làm lại" },
    {
      type: "list",
      items: [
        ["Kiểm thử trên Android sớm hơn và nhiều hơn. Phần lớn bất ngờ đến từ cách Android đặt focus, và sửa muộn tốn công hơn nhiều so với thử sớm."],
        ["Kiểm thử trên nhiều hơn một chiếc iPhone, vì những bản sửa dựa vào thời gian có thể chạy khác nhau trên máy khác."],
        ["Ghi lại các giới hạn chấp nhận được ngay trong lúc làm, kèm lý do."],
      ],
    },
    { type: "heading", level: 2, text: "Tóm lại" },
    {
      type: "list",
      items: [
        ["Thu gọn checklist chung về đúng những gì áp dụng được, và ghi lại lý do."],
        ["Đừng mặc định iPhone và Android giống nhau. Hãy thử riêng từng bên."],
        ["Chủ động điều khiển điểm focus đầu tiên, đừng phó mặc cho nền tảng."],
        ["Văn bản dài cần chia đoạn và tải trước, chỉ đặt giới hạn thôi là chưa đủ."],
        ["Dùng dữ liệu thật, và giữ một danh sách những giới hạn chưa sửa được."],
      ],
    },
  ],
};
