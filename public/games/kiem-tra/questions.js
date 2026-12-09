/* =========================================================
   GAME 4 – ÔN TẬP TỔNG HỢP: 10 câu hỏi, xếp từ dễ đến khó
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
    topic: 1,
    q: "Bé thấy ổ điện đang bốc khói. Bé nên làm gì?",
    options: [
      "Tránh xa và gọi người lớn ngay",
      "Lấy nước dội vào ổ điện",
      "Rút phích cắm ra xem",
      "Thổi mạnh cho hết khói"
    ],
    why: "Ổ điện bốc khói rất nguy hiểm. Bé hãy tránh xa và gọi người lớn ngay!"
  },
  {
    topic: 2,
    q: "Nhà đang cháy mà thang máy vẫn chạy. Bé nên làm gì?",
    options: [
      "Đi xuống bằng thang bộ",
      "Đi thang máy cho nhanh",
      "Đứng chờ thang máy lên",
      "Trèo ra ngoài cửa sổ"
    ],
    why: "Khi cháy, thang máy dễ bị kẹt. Bé nhớ đi thang bộ nha!"
  },
  {
    topic: 2,
    q: "Bé thấy khói bốc ra từ nhà hàng xóm. Bé gọi số nào?",
    options: ["114", "113", "115", "111"],
    why: "114 là số gọi chú cứu hỏa. Thấy cháy, bé gọi ngay số này!"
  },
  // ---------- Trung bình ----------
  {
    topic: 1,
    q: "Sạc điện thoại qua đêm, bé nên để máy ở đâu?",
    options: [
      "Trên bàn, xa chăn gối",
      "Dưới gối cho khỏi rơi",
      "Trên giường, cạnh chỗ ngủ",
      "Trong ngăn kéo đóng kín"
    ],
    why: "Máy nóng lên khi sạc. Để gần chăn gối dễ gây cháy lắm!"
  },
  {
    topic: 2,
    q: "Quần áo của bé bị bén lửa. Bé nên làm gì?",
    options: [
      "Dừng lại, nằm xuống, lăn tròn",
      "Chạy thật nhanh đi tìm nước",
      "Đứng yên, vẫy tay cho lửa tắt",
      "Hét to và chạy đi tìm mẹ"
    ],
    why: "Chạy làm lửa to hơn. Bé hãy dừng lại, nằm xuống, che mặt rồi lăn tròn nha!"
  },
  {
    topic: 3,
    q: "Vì sao đi qua chỗ có khói, bé phải cúi thấp người?",
    options: [
      "Khói bay lên cao, sát sàn dễ thở hơn",
      "Khói nằm sát sàn, cúi để nhìn rõ",
      "Để lửa không bén vào tóc",
      "Để chạy được nhanh hơn"
    ],
    why: "Khói bay lên cao, nên sát sàn ít khói và dễ thở hơn."
  },
  {
    topic: 1,
    q: "Chảo dầu trên bếp bị bốc cháy. Cách dập lửa đúng là gì?",
    options: [
      "Tắt bếp, đậy kín nắp chảo",
      "Đổ nước vào chảo",
      "Bưng chảo ra bồn rửa",
      "Rắc bột mì lên lửa"
    ],
    why: "Đổ nước làm lửa bùng to. Đậy nắp lại thì lửa sẽ tắt."
  },
  // ---------- Khó ----------
  {
    topic: 1,
    q: "Bé ngửi thấy mùi gas. Việc nào bé KHÔNG được làm?",
    options: [
      "Bật đèn lên để tìm chỗ rò",
      "Mở cửa sổ cho thoáng",
      "Ra ngoài và gọi người lớn",
      "Nhờ người lớn khóa bình gas"
    ],
    why: "Bật đèn có thể tạo tia lửa làm gas bốc cháy. Bé hãy ra ngoài ngay lập tức!"
  },
  {
    topic: 3,
    multi: 2,
    q: "Bé bị kẹt trong phòng, khói đang lọt vào. Bé nên làm gì?",
    options: [
      "Lấy khăn ướt chèn khe cửa",
      "Ra cửa sổ vẫy khăn, gọi to",
      "Trốn vào tủ quần áo",
      "Mở cửa cho khói bay ra",
      "Nhảy từ cửa sổ xuống",
      "Bật quạt thổi khói đi"
    ],
    why: "Chặn khói và ra hiệu để chú cứu hỏa thấy bé. Bé đừng trốn, cũng đừng nhảy xuống đâu!"
  },
  {
    topic: 3,
    multi: 2,
    q: "Bé phải đi qua hành lang đầy khói. Bé nên làm gì?",
    options: [
      "Lấy khăn che mũi và miệng",
      "Cúi thấp, đi men theo tường",
      "Nín thở rồi chạy thật nhanh",
      "Dừng lại tìm đồ chơi",
      "Đi thang máy cho nhanh",
      "Đứng thẳng để nhìn đường"
    ],
    why: "Che mũi, cúi thấp để ít hít khói. Đi men tường để không lạc đường."
  }
];

window.TOPICS = {
  1: { name: "Nhận diện nguy cơ", color: "#F0643C", bg: "#FFEDE6" },
  2: { name: "Thoát hiểm",        color: "#2F7BEA", bg: "#E6F0FF" },
  3: { name: "Xử lý khói",        color: "#8A5BE0", bg: "#F1EAFF" }
};
