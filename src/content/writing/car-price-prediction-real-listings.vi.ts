import { b, type ArticleText } from "./types";

export const carPricePredictionRealListingsVi: ArticleText = {
  title: "Những gì mình học được khi dự đoán giá xe cũ từ một sàn rao bán thật",
  description:
    "Đầu năm 2026, một bài báo mình đồng tác giả đã được đăng. Bài này là phiên bản ngắn và dễ hiểu: nhóm đã làm gì, các con số nói gì, và những gì mình không muốn nói quá.",
  blocks: [
    { type: "paragraph", content: ["Đầu năm 2026, một bài báo mình đồng tác giả đã được đăng: \"Car Price Analysis Using Data Collected from an Online Sales Platform\" (International Journal of Information Technology and Computer Science, 2026, DOI 10.5815/ijitcs.2026.01.07, truy cập mở). Mình là tác giả thứ hai. Phần của mình là hỗ trợ thu thập dữ liệu, chọn và tinh chỉnh mô hình, và vẽ các biểu đồ đánh giá."] },
    { type: "paragraph", content: ["Bài này là phiên bản ngắn và dễ hiểu: nhóm đã làm gì, các con số nói gì, và những gì mình không muốn nói quá."] },
    { type: "heading", level: 2, text: "Câu hỏi đặt ra" },
    { type: "paragraph", content: ["Liệu có thể dự đoán giá rao bán của một chiếc xe cũ ở Việt Nam từ dữ liệu trên trang rao bán không? Phần lớn các nghiên cứu trước mà nhóm đọc dùng bộ dữ liệu có sẵn. Nhóm muốn tự xây bộ dữ liệu từ một sàn thật, vì tin rao thật lộn xộn theo những kiểu mà một bộ dữ liệu sạch không cho thấy."] },
    { type: "heading", level: 2, text: "1. Xây bộ dữ liệu" },
    { type: "paragraph", content: ["Nhóm thu thập tin rao từ một sàn ô tô của Việt Nam và chỉ giữ những người bán được sàn đánh dấu là \"Đối tác\" đã xác minh. Ai cũng có thể đăng ký và đăng tin miễn phí, nên tin chưa xác minh có thể là giả hoặc đăng cẩu thả. Người bán đã xác minh cho mức giá đáng tin hơn."] },
    { type: "paragraph", content: ["Việc crawl gồm bốn bước: đọc trang danh sách, mở trang chi tiết của từng xe, lấy các trường dữ liệu, rồi sang trang danh sách kế tiếp. Có hai chi tiết quan trọng:"] },
    {
      type: "list",
      items: [
        [b("Thiếu dữ liệu là chuyện bình thường."), " Khi một trang không mở được hoặc một trường bị trống, nhóm ghi \"-\" và quyết định cách xử lý sau."],
        [b("Màu xe hay bị thiếu,"), " nên nhóm bổ sung theo hai cách. Trước tiên tìm màu trong phần mô tả tin. Nếu không có, một mô hình nhận diện ảnh sẽ đoán màu từ ảnh xe."],
      ],
    },
    { type: "paragraph", content: ["Có hai thứ khiến việc crawl khó hơn nghe qua. Dữ liệu thu về có nhiều rác, phải làm sạch. Và quá trình crawl phải tự chạy liên tục trong thời gian dài, nên máy phải bật suốt và phải canh để tiến trình tự động không bị dừng. Lúc đó trợ lý lập trình AI cũng chưa phổ biến, nên phần lớn việc gỡ lỗi là làm tay."] },
    { type: "paragraph", content: ["Dữ liệu thô có 21 cột và 2.688 dòng. Năm cột bị khuyết, nặng nhất là trường người bán với 1.007 giá trị trống."] },
    { type: "heading", level: 2, text: "2. Xem dữ liệu trước khi nghĩ đến mô hình" },
    { type: "paragraph", content: ["Nhóm khám phá dữ liệu hai lần: một lần khi còn thô, một lần sau khi làm sạch. Có những điều mình không đoán trước được:"] },
    {
      type: "list",
      items: [
        [b("Giá lệch rất mạnh."), " Giá trung bình khoảng 619 triệu đồng nhưng trung vị chỉ khoảng 476 triệu, vì vài chiếc rất đắt kéo trung bình lên (một chiếc Ferrari khoảng 12 tỷ đồng)."],
        [b("Loại người bán và hãng xe ảnh hưởng rõ đến giá."), " Kiểm định thống kê (ANOVA) xếp loại người bán là yếu tố tác động mạnh nhất trong các biến phân loại, hãng xe cũng tác động mạnh."],
        [b("Loại nhiên liệu, tình trạng xe và số chỗ ngồi"), " không cho thấy tác động đáng kể, nên nhóm bỏ."],
      ],
    },
    { type: "heading", level: 2, text: "3. Chọn mô hình" },
    { type: "paragraph", content: ["Nhóm huấn luyện bảy mô hình với thiết lập mặc định rồi xếp hạng theo R², trong đó 1,0 là hoàn hảo:"] },
    {
      type: "chart",
      caption: "R² của các mô hình khi huấn luyện với thiết lập mặc định (1,0 là hoàn hảo). Vẽ lại từ Bảng 2 của bài báo.",
      data: [
        { label: "XGBoost", value: 0.776, text: "0,776", highlight: true },
        { label: "Random Forest", value: 0.698, text: "0,698" },
        { label: "Decision Tree", value: 0.594, text: "0,594" },
        { label: "Histogram Gradient Boosting", value: 0.339, text: "0,339" },
        { label: "K-Nearest Neighbours", value: 0.011, text: "0,011" },
        { label: "SVR", value: -0.041, text: "-0,041" },
      ],
      note: "Không vẽ: Linear Regression, với R² khoảng -1,7 × 10⁸.",
    },
    { type: "paragraph", content: ["Rút ra hai điều. Thứ nhất, các mô hình dạng cây cho kết quả tốt nhất, và không cần chuẩn hoá các giá trị số cho chúng. Thứ hai, hồi quy tuyến tính thất bại nặng đến mức con số kia không phải gõ nhầm: quan hệ giữa các đặc trưng này và giá xe khác xa một đường thẳng."] },
    { type: "paragraph", content: ["Mã hoá one-hot cho các biến phân loại cho kết quả tốt hơn label encoding, nên các bước sau dùng one-hot."] },
    { type: "paragraph", content: ["Điều làm mình bất ngờ nhất là XGBoost đứng đầu. Mình từng thấy nó làm tốt trên nhiều bộ dữ liệu vào thời điểm đó, nên việc nó thắng cả trên bộ dữ liệu lộn xộn hơn của chính nhóm là dấu hiệu tốt cho thấy nó xử lý loại dữ liệu bảng này khá ổn định."] },
    { type: "heading", level: 2, text: "4. Tinh chỉnh, và nó giúp được bao nhiêu" },
    { type: "paragraph", content: ["Nhóm tinh chỉnh XGBoost bằng tìm kiếm ngẫu nhiên (50 lần thử, có cross-validation) trên các thiết lập như số cây, độ sâu cây, learning rate và regularisation. Kết quả khi chia train-test theo tỷ lệ 80/20:"] },
    {
      type: "table",
      caption: "XGBoost trước và sau khi tinh chỉnh, chia train-test theo tỷ lệ 80/20",
      headers: ["Chỉ số", "Mặc định", "Đã tinh chỉnh"],
      rows: [
        [["R²"], ["0,776"], ["0,779"]],
        [["Sai số tuyệt đối trung bình"], ["khoảng 106 triệu đồng"], ["khoảng 96 triệu đồng"]],
      ],
    },
    { type: "paragraph", content: ["R² gần như không đổi. Sai số giảm khoảng 10 triệu đồng. Tinh chỉnh có giúp, nhưng chọn đúng loại mô hình quan trọng hơn nhiều so với tinh chỉnh nó."] },
    { type: "heading", level: 2, text: "5. Những gì mình không muốn nói quá" },
    {
      type: "list",
      items: [
        [b("Sai số trung bình vẫn còn lớn."), " Khoảng 96 triệu đồng là chừng 15% giá trung bình (mình tự chia, không phải con số trong bài báo)."],
        [b("Cross-validation 10 lần cho R² trung bình 0,73, không phải 0,78."), " Đa số các lần nằm trong khoảng 0,67 đến 0,85, nhưng có một lần chỉ đạt 0,42. Với 2.688 mẫu, cách chia dữ liệu làm kết quả thay đổi."],
        [b("Nhóm có nói rõ trong bài báo:"), " 0,776 chỉ ở mức trung bình so với các nghiên cứu tương tự. Lý do nhóm đưa ra là bộ dữ liệu nhỏ, tin rao nhiễu và có giá trị ngoại lai, phân bố giá bị lệch, và chưa làm feature engineering."],
        [b("Đây là một sàn, ở một quốc gia."), " Không có gì cho thấy mô hình dùng được cho thị trường khác."],
      ],
    },
    { type: "heading", level: 2, text: "Nếu làm tiếp" },
    { type: "paragraph", content: ["Tạo thêm đặc trưng thay vì chỉ mã hoá những gì có sẵn, chẳng hạn tuổi xe và phân khúc hãng. Dự đoán logarit của giá để giảm độ lệch. Và thu thập thêm tin trong thời gian dài hơn, để mô hình thấy được nhiều hơn một lát cắt của thị trường."] },
    { type: "paragraph", content: ["Bài báo được truy cập mở theo giấy phép CC BY 4.0 nếu bạn muốn xem đầy đủ các bảng và hình."] },
  ],
};
