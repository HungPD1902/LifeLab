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
   - multi  : (tuỳ chọn, hiện không câu nào dùng) câu tích nhiều ô — có bao
              nhiêu đáp án đúng; đó là `multi` đáp án ĐẦU TIÊN trong options.
   - wrong  : lời giải thích riêng cho từng đáp án sai, theo thứ tự các
              đáp án sai trong options (1 câu ngắn, theo sách).
   - why    : lời giải thích của mascot (1–2 câu ngắn), khi chọn đúng
              hoặc khi câu tích nhiều ô còn thiếu đáp án đúng.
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
    wrong: [
      "Không dội nước vào đồ điện đang cháy, bé có thể bị điện giật đấy!",
      "Chạm vào ổ điện đang bốc khói rất nguy hiểm. Để người lớn ngắt điện nhé!",
      "Không được thổi hay quạt khói, lửa sẽ cháy to hơn. Gọi người lớn ngay!"
    ],
    why: "Ổ điện bốc khói rất nguy hiểm. Bé hãy tránh xa và gọi người lớn ngay!"
  },
  {
    topic: 2, // Lớp 1 CĐ3 tr. 16, 18; Lớp 2 CĐ4 tr. 21
    q: "Bé thấy khói bốc ra từ nhà hàng xóm. Bé sẽ gọi số nào?",
    options: ["114", "117", "115", "111"],
    wrong: [
      "117 là số báo giờ, không phải số báo cháy. Bé nhớ gọi 114 nhé!",
      "115 là số gọi xe cấp cứu. Khi có cháy, bé gọi 114 nhé!",
      "111 là tổng đài bảo vệ trẻ em. Khi có cháy, bé gọi 114 nhé!"
    ],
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
    wrong: [
      "Thang máy có thể dừng giữa chừng và bị khói bay vào. Bé đi thang bộ nhé!",
      "Tuyệt đối không nhảy từ trên cao xuống, rất nguy hiểm!",
      "Trốn trong nhà vệ sinh không ngăn được khói, lại khó được tìm thấy!"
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
    wrong: [
      "Vừa sạc vừa dùng làm máy rất nóng, có thể gây cháy nổ đấy!",
      "Sạc qua đêm cạnh gối dễ làm máy nóng và gây cháy khi bé đang ngủ!",
      "Cắm nhiều đồ điện vào một ổ dễ làm ổ quá tải và gây cháy!"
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
    wrong: [
      "Tay nắm nóng là lửa ở ngay sau cửa. Mở ra, lửa và khói sẽ ùa vào!",
      "Chờ cửa nguội sẽ mất thời gian. Bé hãy tìm lối thoát khác ngay!",
      "Lửa đang ở sau cửa, đạp cửa ra rất nguy hiểm. Bé tìm lối khác nhé!"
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
    wrong: [
      "Ngược rồi! Khói nóng bay lên cao, sát sàn mới ít khói và dễ thở.",
      "Cúi thấp không phải để chạy nhanh, mà để tránh hít khói độc.",
      "Cúi thấp là để tránh lớp khói độc ở phía trên, giúp bé dễ thở hơn."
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
    wrong: [
      "Chạy sẽ làm lửa cháy to hơn. Bé hãy dừng lại, nằm xuống, lăn tròn!",
      "Gió không làm tắt lửa mà làm lửa to hơn. Bé hãy nằm xuống, lăn tròn!",
      "Lấy tay phủi lửa dễ bị bỏng. Bé hãy nằm xuống, che mặt, lăn tròn!"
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
    wrong: [
      "Mở cửa cho gas bay ra là việc nên làm đấy! Việc cấm là bật đèn, quạt.",
      "Báo ngay cho bố mẹ là việc nên làm đấy! Việc cấm là bật đèn, quạt.",
      "Nhờ người lớn khóa van gas là việc nên làm! Việc cấm là bật đèn, quạt."
    ],
    why: "Bật đèn, quạt có thể tạo tia lửa làm gas bốc cháy. Bé hãy mở cửa và báo bố mẹ ngay!"
  },
  {
    topic: 3, // Lớp 2 CĐ4 tr. 18, 20; Lớp 2 Phụ lục câu 7, 9 tr. 23
    q: "Khói lọt qua khe cửa, bé không ra ngoài được. Bé nên làm gì?",
    options: [
      "Chèn khăn ướt vào khe, ra cửa sổ gọi to",
      "Chèn khăn khô vào khe rồi trốn vào tủ",
      "Mở cửa xem lửa ở đâu rồi mới chạy ra",
      "Ra cửa sổ rồi trèo xuống tầng dưới"
    ],
    wrong: [
      "Khăn phải thấm nước mới chặn được khói. Trốn trong tủ lại khó được tìm thấy!",
      "Không mở cửa nhé! Khói và lửa bên ngoài sẽ ùa ngay vào phòng.",
      "Tuyệt đối không leo trèo hay nhảy từ trên cao, rất nguy hiểm!"
    ],
    why: "Khăn ướt chặn khói ở khe cửa. Ra cửa sổ vẫy khăn, gọi to để chú cứu hỏa thấy bé!"
  },
  {
    topic: 3, // Lớp 1 CĐ4 tr. 21, 24; Lớp 2 CĐ2 tr. 10, CĐ3 tr. 15, Phụ lục câu 3, 6 tr. 23
    q: "Bé đi qua hành lang đầy khói. Cách nào an toàn nhất?",
    options: [
      "Khăn ướt che mũi, cúi thấp, men tường",
      "Khăn khô che mũi, cúi thấp, men tường",
      "Khăn ướt che mũi, đứng thẳng chạy ra",
      "Cúi thấp, chạy vào thang máy cho nhanh"
    ],
    wrong: [
      "Khăn phải thấm nước mới cản được khói độc. Bé nhớ dùng khăn ướt nhé!",
      "Khói bay lên cao, đứng thẳng sẽ hít phải nhiều khói. Bé hãy cúi thấp nhé!",
      "Thang máy có thể dừng giữa chừng và bị khói bay vào. Đi thang bộ nhé!"
    ],
    why: "Che mũi, cúi thấp để ít hít khói. Đi men tường để không lạc đường."
  }
];

window.TOPICS = {
  1: { name: "Nhận diện nguy cơ", color: "#F0643C", bg: "#FFEDE6" },
  2: { name: "Thoát hiểm",        color: "#2F7BEA", bg: "#E6F0FF" },
  3: { name: "Xử lý khói",        color: "#8A5BE0", bg: "#F1EAFF" }
};
