/* =========================================================
   GAME 4 – ÔN TẬP TỔNG HỢP: 10 câu hỏi ABCD
   Sửa nội dung câu hỏi ngay trong file này.
   - topic : 1 = Game 1 (Nhận diện nguy cơ cháy)
             2 = Game 2 (Tìm đường thoát hiểm)
             3 = Game 3 (Xử lý khói trong căn hộ)
   - options: 4 đáp án, đáp án ĐẦU TIÊN là đáp án đúng.
             (Thứ tự A–B–C–D được xáo trộn mỗi lượt chơi.)
   - why    : lời giải thích của mascot (1–2 câu ngắn).
   ========================================================= */
window.QUESTIONS = [
  {
    topic: 1,
    q: "Bàn là vừa dùng xong vẫn còn nóng. Bạn nên làm gì?",
    options: [
      "Rút điện, dựng bàn là lên đế, xa quần áo",
      "Đặt úp bàn là lên đống quần áo",
      "Cất ngay bàn là vào tủ quần áo",
      "Để bàn là trên giường cho nhanh nguội"
    ],
    why: "Bàn là còn rất nóng có thể làm vải bắt cháy. Hãy rút điện và để bàn là xa đồ dễ cháy nhé!"
  },
  {
    topic: 1,
    q: "Ổ cắm nào dưới đây dễ gây cháy nhất?",
    options: [
      "Ổ cắm cắm quá nhiều thiết bị cùng lúc",
      "Ổ cắm có nắp che an toàn",
      "Ổ cắm gắn chắc chắn trên tường",
      "Ổ cắm đang không cắm thiết bị nào"
    ],
    why: "Cắm quá nhiều thiết bị vào một ổ sẽ làm dây điện quá tải, nóng lên và dễ gây cháy."
  },
  {
    topic: 1,
    q: "Vật nào KHÔNG nên để gần bếp đang nấu?",
    options: [
      "Cuộn khăn giấy",
      "Nắp vung nồi",
      "Muôi inox",
      "Đĩa sứ"
    ],
    why: "Khăn giấy rất dễ bắt lửa. Luôn để giấy, khăn, chai dầu xa khu vực nấu ăn."
  },
  {
    topic: 2,
    q: "Khi tòa nhà có cháy, bạn nên thoát xuống dưới bằng cách nào?",
    options: [
      "Đi thang bộ thoát hiểm",
      "Đi thang máy cho nhanh",
      "Nhảy từ cửa sổ xuống",
      "Trốn vào nhà vệ sinh"
    ],
    why: "Khi cháy, thang máy có thể mất điện và kẹt lại, khói còn tràn vào buồng thang. Hãy đi thang bộ!"
  },
  {
    topic: 2,
    q: "Trước khi mở một cánh cửa khi có cháy, bạn cần làm gì?",
    options: [
      "Áp mu bàn tay lên cửa để kiểm tra độ nóng",
      "Đạp mạnh cho cửa mở thật nhanh",
      "Mở toang cửa để nhìn cho rõ",
      "Gõ cửa thật to rồi chờ"
    ],
    why: "Cửa nóng nghĩa là lửa có thể ở ngay phía sau. Cửa nóng thì không mở, hãy tìm lối khác."
  },
  {
    topic: 2,
    q: "Số điện thoại báo cháy và cứu nạn ở Việt Nam là số nào?",
    options: ["114", "113", "115", "116"],
    why: "114 là số Cảnh sát PCCC và cứu nạn cứu hộ. 113 là Công an, 115 là Cấp cứu y tế."
  },
  {
    topic: 2,
    q: "Khi gọi 114, thông tin nào quan trọng nhất cần báo?",
    options: [
      "Địa chỉ chính xác và có người mắc kẹt không",
      "Đồ đạc trong nhà đáng giá bao nhiêu tiền",
      "Nguyên nhân vì sao xảy ra cháy",
      "Món đồ nào đang bị cháy"
    ],
    why: "Cứu hộ cần biết đến đâu và có ai đang gặp nguy hiểm. Hãy báo địa chỉ, tình trạng cháy và người mắc kẹt."
  },
  {
    topic: 3,
    q: "Khói đang lọt qua khe cửa vào phòng. Bạn nên làm gì?",
    options: [
      "Dùng khăn ẩm bịt kín khe cửa",
      "Mở hé cửa ra xem bên ngoài",
      "Chui xuống gầm bàn để trốn",
      "Thu dọn đồ chơi vào balo"
    ],
    why: "Khăn ẩm chặn khói độc lọt vào và không dễ bắt lửa, giúp bạn an toàn lâu hơn khi chờ cứu hộ."
  },
  {
    topic: 3,
    q: "Cần di chuyển qua phòng có khói. Bạn nên đi thế nào?",
    options: [
      "Cúi thấp người, đi sát sàn",
      "Đứng thẳng và chạy thật nhanh",
      "Bật quạt thật to để thổi khói",
      "Nhón chân đi cho nhẹ nhàng"
    ],
    why: "Khói nóng bay lên cao nên sát sàn không khí sạch hơn. Cúi thấp giúp tránh hít phải khói độc."
  },
  {
    topic: 3,
    q: "Bạn đang chờ cứu hộ ở ban công. Làm sao để các chú cứu hỏa thấy bạn?",
    options: [
      "Vẫy khăn sáng màu và hô to",
      "Ném đồ vật xuống dưới",
      "Leo qua lan can để gọi",
      "Ngồi trốn vào góc tường"
    ],
    why: "Khăn sáng màu dễ nhìn thấy từ xa. Đứng trong lan can, vẫy khăn và hô to là cách ra hiệu an toàn."
  }
];

window.TOPICS = {
  1: { name: "Nhận diện nguy cơ", color: "#F0643C", bg: "#FFEDE6" },
  2: { name: "Thoát hiểm",        color: "#2F7BEA", bg: "#E6F0FF" },
  3: { name: "Xử lý khói",        color: "#8A5BE0", bg: "#F1EAFF" }
};
