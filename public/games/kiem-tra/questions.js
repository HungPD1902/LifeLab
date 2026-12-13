/* =========================================================
   GAME 4 – ÔN TẬP TỔNG HỢP: 10 câu hỏi, xếp từ dễ đến khó
   Nội dung theo bộ sách "Kĩ năng phòng cháy và chữa cháy cho
   học sinh tiểu học" (lớp 1–5) — nguồn từng câu: docs/game4-cau-hoi.md
   Sửa nội dung câu hỏi ngay trong file này.
   - topic  : 1 = Game 1 (Nhận diện nguy cơ cháy)
              2 = Game 2 (Tìm đường thoát hiểm)
              3 = Game 3 (Xử lý khói trong căn hộ)
   - options: các đáp án; đáp án ĐẦU TIÊN là đáp án đúng.
              (Thứ tự đáp án được xáo trộn mỗi lượt chơi.)
   - multi  : (tuỳ chọn) câu tích nhiều ô — có bao nhiêu đáp án đúng;
              đó là `multi` đáp án ĐẦU TIÊN trong options.
   - why    : lời giải thích của mascot (1–2 câu ngắn).
   ========================================================= */
window.QUESTIONS = [
  // ---------- Dễ ----------
  {
    topic: 1, // Lớp 4 Phụ lục tr. 24; Lớp 2 CĐ3 tr. 15
    q: "Bé thấy ổ điện đang bốc khói. Bé nên làm gì?",
    options: [
      "Tránh xa và gọi người lớn ngay",
      "Lấy nước dội vào ổ điện",
      "Rút phích cắm ra",
      "Thổi mạnh cho hết khói"
    ],
    why: "Ổ điện bốc khói rất nguy hiểm. Bé hãy tránh xa và gọi người lớn ngay!"
  },
  {
    topic: 2, // Lớp 1 CĐ3 tr. 16, 18; Lớp 2 CĐ4 tr. 21
    q: "Bé thấy khói bốc ra từ nhà hàng xóm. Bé sẽ gọi số nào?",
    options: ["114", "117", "115", "111"],
    why: "114 là số gọi chú cứu hỏa. Thấy cháy, bé gọi ngay số này!"
  },
  {
    topic: 2, // Lớp 1 CĐ4 tr. 22; Lớp 2 CĐ2 tr. 10, tr. 23
    q: "Nhà đang cháy. Bé nên xuống tầng bằng đường nào?",
    options: [
      "Thang bộ không có khói",
      "Thang máy cho nhanh",
      "Trèo ra cửa sổ rồi nhảy xuống",
      "Trốn vào nhà vệ sinh chờ"
    ],
    why: "Khi cháy, thang máy dễ mất điện và kẹt lại. Bé nhớ đi thang bộ nha!"
  },
  // ---------- Trung bình ----------
  {
    topic: 1, // Lớp 1 CĐ2 tr. 9–10; Lớp 4 CĐ4 tr. 19–20; Lớp 3 Bài 4 tr. 18; Lớp 5 CĐ3 tr. 15
    q: "Điện thoại của bé đang sạc pin. Việc nào sau đây là đúng?",
    options: [
      "Chờ sạc xong, rút sạc rồi mới dùng",
      "Vừa sạc vừa xem phim",
      "Cắm sạc qua đêm cạnh gối",
      "Cắm chung ổ với thật nhiều đồ điện"
    ],
    why: "Máy nóng lên khi sạc. Sạc xong mới dùng thì an toàn hơn!"
  },
  {
    topic: 2, // Lớp 2 CĐ2 tr. 10
    q: "Đang tìm lối thoát, bé chạm thấy tay nắm cửa rất nóng. Bé nên làm gì?",
    options: [
      "Không mở, tìm lối thoát khác",
      "Mở thật nhanh rồi chạy qua",
      "Đứng chờ cửa nguội rồi mở",
      "Đạp mạnh cho cửa bật ra"
    ],
    why: "Tay nắm nóng là lửa đang ở sau cửa. Bé tìm đường khác ngay!"
  },
  {
    topic: 3, // Lớp 2 Phụ lục câu 3 tr. 23; Lớp 1 CĐ4 tr. 21
    q: "Vì sao đi qua chỗ có khói, bé phải cúi thấp người?",
    options: [
      "Sát sàn ít khói, dễ thở hơn",
      "Khói nằm sát sàn, cúi để nhìn rõ",
      "Để chạy được nhanh hơn",
      "Để lửa không bén vào tóc"
    ],
    why: "Khói bay lên cao, nên sát sàn ít khói và dễ thở hơn."
  },
  {
    topic: 2, // Lớp 1 CĐ4 tr. 22; Lớp 5 CĐ1 tr. 5, 8; Lớp 2 tr. 22–23
    q: "Nếu lửa bén vào quần áo, bé nên làm gì?",
    options: [
      "Dừng lại, nằm xuống, che mặt, lăn tròn",
      "Chạy thật nhanh đi tìm nước",
      "Chạy vòng quanh cho gió thổi tắt lửa",
      "Đứng yên, lấy tay phủi lửa"
    ],
    why: "Chạy làm lửa to hơn. Bé hãy dừng lại, nằm xuống, che mặt rồi lăn tròn nha!"
  },
  // ---------- Khó ----------
  {
    topic: 1, // Lớp 3 Phụ lục tr. 22; Lớp 4 CĐ4 tr. 19; Lớp 3 Bài 4 tr. 18; Lớp 5 CĐ3 tr. 15
    q: "Bé ngửi thấy mùi gas trong bếp. Việc nào bé KHÔNG được làm?",
    options: [
      "Bật đèn, bật quạt cho thoáng",
      "Mở cửa cho gas bay ra",
      "Báo ngay cho bố mẹ",
      "Nhờ người lớn khóa van bình gas"
    ],
    why: "Bật đèn, quạt có thể tạo tia lửa làm gas bốc cháy. Bé hãy mở cửa và báo bố mẹ ngay!"
  },
  {
    topic: 3, // Lớp 2 CĐ4 tr. 18, 20; Lớp 2 Phụ lục câu 7, 9 tr. 23; Lớp 2 CĐ3 tr. 15
    multi: 2,
    q: "Bé bị kẹt trong phòng, khói lọt qua khe cửa. Bé nên làm gì?",
    options: [
      "Chèn khăn, chăn ướt vào khe cửa",
      "Ra cửa sổ vẫy khăn, gọi to",
      "Trốn vào tủ hoặc gầm giường",
      "Nhảy từ cửa sổ xuống",
      "Mở cửa cho khói bay ra",
      "Bật quạt thổi khói đi"
    ],
    why: "Chặn khói và ra hiệu để chú cứu hỏa thấy bé. Bé đừng trốn, cũng đừng nhảy xuống đâu!"
  },
  {
    topic: 3, // Lớp 1 CĐ4 tr. 21, tr. 24; Lớp 2 CĐ2 tr. 10, CĐ3 tr. 14, CĐ4 tr. 18, 21, tr. 23; Lớp 1 CĐ2 tr. 12
    multi: 2,
    q: "Bé phải đi qua hành lang đầy khói để ra ngoài. Bé nên làm gì?",
    options: [
      "Lấy khăn ướt che mũi và miệng",
      "Cúi thấp, đi men theo tường",
      "Quay lại lấy đồ chơi",
      "Đi thang máy cho nhanh",
      "Đứng thẳng để nhìn đường",
      "Chen lấn, xô đẩy để ra trước"
    ],
    why: "Che mũi, cúi thấp để ít hít khói. Đi men tường để không lạc đường."
  }
];

window.TOPICS = {
  1: { name: "Nhận diện nguy cơ", color: "#F0643C", bg: "#FFEDE6" },
  2: { name: "Thoát hiểm",        color: "#2F7BEA", bg: "#E6F0FF" },
  3: { name: "Xử lý khói",        color: "#8A5BE0", bg: "#F1EAFF" }
};
