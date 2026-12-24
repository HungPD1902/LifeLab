/* =========================================================
   GAME 4 – ÔN TẬP TỔNG HỢP: 10 câu hỏi
   Câu hỏi, đáp án và `why` lấy nguyên văn từ tài liệu của nhóm:
   https://docs.google.com/document/d/1aqXVC3ygzMsFj_rMRTD7R4Iy9pVFvgrrcbkHhHseGNI
   Ghi chú từng câu: docs/game4-cau-hoi.md
   Sửa nội dung câu hỏi ngay trong file này.
   - topic  : 1 = Game 1 (Nhận diện nguy cơ cháy)
              2 = Game 2 (Tìm đường thoát hiểm)
              3 = Game 3 (Xử lý khói trong căn hộ)
   - img    : hình minh hoạ 700 × 300 trong img/cau/; alt: lời mô tả hình.
   - options: các đáp án; đáp án ĐẦU TIÊN là đáp án đúng.
              (Thứ tự đáp án được xáo trộn mỗi lượt chơi.)
   - multi  : (tuỳ chọn, hiện không câu nào dùng) câu tích nhiều ô — có bao
              nhiêu đáp án đúng; đó là `multi` đáp án ĐẦU TIÊN trong options.
   - wrong  : lời giải thích riêng cho từng đáp án sai, theo thứ tự các
              đáp án sai trong options (1–2 câu ngắn). Nội dung dựa theo bộ sách
              "Kĩ năng phòng cháy và chữa cháy cho học sinh tiểu học" (NXB Giáo
              dục Việt Nam); cuối dòng: L = lớp, tr. = số trang in trong sách.
   - why    : lời giải thích của mascot, khi chọn đúng hoặc khi câu tích
              nhiều ô còn thiếu đáp án đúng.
   ========================================================= */
window.QUESTIONS = [
  {
    topic: 1,
    img: "cau-1.webp", alt: "Ổ cắm điện đang bốc khói",
    q: "Khi phát hiện ổ cắm điện đang bốc khói, em nên làm gì?",
    options: [
      "Tránh xa và báo ngay cho người lớn",
      "Dùng nước để dập tắt khói",
      "Tự rút phích cắm ra khỏi ổ điện",
      "Thổi mạnh để khói bay đi"
    ],
    wrong: [
      "Đồ điện bị cháy thì tuyệt đối không dùng nước! Em hãy gọi ngay người lớn nhé!", // L4 tr.24
      "Em đừng tự chạm vào ổ điện đang bốc khói! Hãy gọi ngay người lớn đến ngắt nguồn điện nhé!", // L4 tr.24
      "Thấy khói, em không được thổi hay quạt cho khói bay đi! Hãy tránh xa và báo người lớn nhé!" // L2 tr.15
    ],
    why: "Ổ cắm điện bốc khói có thể gây cháy hoặc điện giật. Em không được chạm vào ổ điện, hãy tránh xa và báo ngay cho người lớn nhé!"
  },
  {
    topic: 2,
    img: "cau-2.webp", alt: "Ngôi nhà hàng xóm đang cháy và một chiếc điện thoại",
    q: "Em phát hiện nhà hàng xóm đang cháy. Em cần gọi số nào để báo cháy?",
    options: ["114", "117", "115", "111"],
    wrong: [
      "117 không phải số của đội chữa cháy. Khi có cháy, em hãy gọi 114 nhé!", // L1 tr.16
      "115 là số gọi xe cấp cứu. Muốn gọi đội chữa cháy, em bấm 114 nhé!", // L1 tr.16; số 115 ngoài sách
      "111 là tổng đài bảo vệ trẻ em. Còn số báo cháy là 114, em nhớ nhé!" // L1 tr.16; số 111 ngoài sách
    ],
    why: "114 là số điện thoại báo cháy. Khi đã ở nơi an toàn, em hãy gọi 114 và nói rõ địa chỉ xảy ra cháy nhé!"
  },
  {
    topic: 2,
    img: "cau-3.webp", alt: "Cầu thang bộ và thang máy",
    q: "Khi chung cư xảy ra cháy, cầu thang bộ vẫn an toàn và thang máy vẫn hoạt động. Em nên chọn cách nào để thoát hiểm?",
    options: [
      "Di chuyển xuống dưới bằng cầu thang bộ",
      "Sử dụng thang máy để xuống nhanh hơn",
      "Trèo qua cửa sổ rồi nhảy xuống",
      "Trốn trong nhà vệ sinh chờ người đến cứu"
    ],
    wrong: [
      "Khi cháy, thang máy sẽ ngừng chạy và khói có thể bay vào làm em bị ngạt. Hãy đi thang bộ nhé!", // L2 tr.10
      "Nhảy từ trên cao xuống vô cùng nguy hiểm! Em hãy xuống bằng cầu thang bộ nhé!", // L2 tr.21, 23
      "Nhà vệ sinh không ngăn được khói, lại làm mọi người khó tìm thấy em. Đừng trốn ở đó nhé!" // L2 tr.23
    ],
    why: "Khi xảy ra cháy, thang máy có thể mất điện và khiến em bị mắc kẹt bên trong. Em hãy sử dụng cầu thang bộ nếu lối đi vẫn an toàn nhé!"
  },
  {
    topic: 1,
    img: "cau-4.webp", alt: "Điện thoại đang cắm sạc",
    q: "Khi sạc điện thoại, em nên làm gì để đảm bảo an toàn?",
    options: [
      "Chờ sạc xong, rút sạc rồi mới sử dụng",
      "Vừa sạc điện thoại vừa chơi game",
      "Đặt điện thoại đang sạc dưới gối",
      "Cắm sạc chung ổ với nhiều thiết bị điện khác"
    ],
    wrong: [
      "Vừa sạc vừa dùng điện thoại có thể gây cháy đấy! Em hãy đợi sạc xong rồi mới chơi nhé!", // L1 tr.9; L4 tr.20
      "Gối làm từ bông, vải nên rất dễ cháy. Em đừng đặt điện thoại đang sạc dưới gối nhé!", // L2 tr.5; L4 tr.5
      "Cắm nhiều thiết bị vào cùng một ổ sẽ làm ổ điện quá tải và gây cháy đấy!" // L4 tr.15; L5 tr.15
    ],
    why: "Vừa sạc vừa chơi game có thể khiến điện thoại nóng lên. Em nên chờ sạc xong rồi mới sử dụng nhé!"
  },
  {
    topic: 2,
    img: "cau-5.webp", alt: "Tay nắm cửa đang rất nóng",
    q: "Khi kiểm tra cửa trước khi mở, em thấy tay nắm rất nóng. Em nên làm gì?",
    options: [
      "Giữ cửa đóng và tìm lối khác an toàn",
      "Hé cửa để nhìn ra ngoài",
      "Dùng khăn lót tay để mở cửa",
      "Đợi tay nắm nguội rồi đi qua cửa đó"
    ],
    wrong: [
      "Tay nắm quá nóng thì tuyệt đối không mở cửa, dù chỉ hé một chút! Em hãy tìm lối khác nhé!", // L2 tr.10
      "Khăn giúp tay đỡ nóng, nhưng cánh cửa này vẫn không được mở! Em hãy tìm lối thoát khác nhé!", // L2 tr.10
      "Đừng đứng đợi! Khi có cháy, em cần thoát ra càng nhanh càng tốt. Hãy tìm lối khác nhé!" // L2 tr.10, 13
    ],
    why: "Tay nắm nóng là dấu hiệu phía bên kia có thể nguy hiểm. Em đừng mở cửa này nhé!"
  },
  {
    topic: 3,
    img: "cau-6.webp", alt: "Bạn nhỏ cúi thấp người dưới lớp khói",
    q: "Khi thoát khỏi đám cháy, vì sao em cần cúi thấp người nếu gặp khói?",
    options: [
      "Để hạn chế hít phải khói độc",
      "Để di chuyển nhanh hơn",
      "Để tránh bị lửa bén vào tóc",
      "Để dễ nghe tiếng người gọi hơn"
    ],
    wrong: [
      "Cúi thấp không giúp em đi nhanh hơn, mà để tránh hơi nóng và khói dày ở phía trên đấy!", // L2 tr.23
      "Không phải để giữ tóc đâu! Cúi thấp giúp em tránh lớp khói dày ở trên, ít hít phải khói độc.", // L2 tr.23
      "Cúi thấp không giúp em nghe rõ hơn. Ở phía dưới có nhiều ô-xi nên em dễ thở hơn đấy!" // L2 tr.23
    ],
    why: "Khói nóng thường bay lên cao nên ở gần mặt sàn sẽ ít khói hơn. Cúi thấp người giúp em hạn chế hít phải khói độc khi thoát hiểm."
  },
  {
    topic: 3,
    img: "cau-7.webp", alt: "Bạn Minh dùng khăn ẩm che mũi giữa khói dày đặc",
    q: "Khi có cháy, bạn Minh định chạy vào hành lang đầy khói vì đã có khăn ẩm che mũi. Theo em, bạn Minh có nên làm vậy không?",
    options: [
      "Không, vì khăn ẩm không thể ngăn hết khói độc",
      "Có, vì khăn ẩm ngăn được mọi loại khói",
      "Có, nếu bạn chạy thật nhanh",
      "Có, nếu bạn nhắm mắt khi chạy"
    ],
    wrong: [
      "Khăn thấm nước chỉ giúp em hạn chế hít phải khói, không ngăn được hết khói độc đâu!", // L2 tr.14
      "Khi chạy, em thở bằng cả mũi và miệng nên khí độc càng dễ vào người. Đừng chạy vào khói nhé!", // L2 tr.23; L5 tr.8
      "Nhắm mắt thì vẫn hít phải khói độc! Lối thoát an toàn là lối ra không có khói, em nhớ nhé!" // L2 tr.10; L5 tr.19
    ],
    why: "Khăn ẩm không thể bảo vệ em hoàn toàn khỏi khói độc. Em cần tránh những lối đi có khói dày đặc."
  },
  {
    topic: 1,
    img: "cau-8.webp", alt: "Bình gas đang rò khí",
    q: "Khi ngửi thấy mùi gas trong bếp, em KHÔNG được làm gì?",
    options: [
      "Bật quạt điện để thổi bớt mùi gas",
      "Nhanh chóng rời khỏi khu vực bếp",
      "Báo ngay cho bố mẹ hoặc người lớn",
      "Nhắc mọi người tránh xa khu vực bếp"
    ],
    wrong: [
      "Rời khỏi bếp là việc NÊN làm! Khi có mùi gas, điều KHÔNG được làm là bật đèn, bật quạt.", // L3 tr.22
      "Báo ngay cho bố mẹ là việc NÊN làm! Còn bật quạt lúc có mùi gas thì dễ gây cháy nổ đấy.", // L3 tr.18, 22
      "Nhắc mọi người tránh xa là việc NÊN làm! Bật quạt điện mới là việc nguy hiểm, em nhớ nhé!" // L3 tr.22
    ],
    why: "Bật hoặc tắt thiết bị điện có thể tạo ra tia lửa gây cháy nổ. Em hãy nhanh chóng rời khỏi bếp và báo cho người lớn ngay nhé!"
  },
  {
    topic: 3,
    img: "cau-9.webp", alt: "Khói lọt qua khe dưới cánh cửa",
    q: "Em bị kẹt trong phòng khi có cháy. Khói đang lọt qua khe cửa. Em nên làm gì?",
    options: [
      "Chèn khăn ẩm vào khe cửa và gọi cứu giúp",
      "Bật quạt để thổi khói ra ngoài",
      "Mở hé cửa để kiểm tra tình hình bên ngoài",
      "Dùng khăn ẩm che mũi rồi chạy ra hành lang có khói"
    ],
    wrong: [
      "Không được quạt cho khói bay đi! Em hãy lấy khăn ướt chèn vào khe cửa để ngăn khói nhé!", // L2 tr.15, 18
      "Ngoài cửa đang có khói, mở hé là khói tràn vào ngay! Em hãy đóng cửa và chèn kín khe nhé!", // L2 tr.10, 18
      "Hành lang có khói không phải lối thoát an toàn! Em hãy ở lại, chèn khe cửa và gọi 114 nhé!" // L2 tr.10, 18, 21
    ],
    why: "Em hãy giữ cửa đóng, dùng khăn ẩm có sẵn để hạn chế khói lọt vào và gọi 114 để được cứu giúp nhé!"
  },
  {
    topic: 1,
    img: "cau-10.webp", alt: "Chiếc khăn vải đặt sát bếp đang cháy lửa",
    q: "Em phát hiện chiếc khăn vải đặt sát bếp đang cháy lửa. Điều gì có thể xảy ra?",
    options: [
      "Chiếc khăn có thể bắt lửa và gây cháy",
      "Chiếc khăn sẽ khô nhanh hơn",
      "Chiếc khăn sẽ làm ngọn lửa nhỏ lại",
      "Không có gì xảy ra vì khăn chưa chạm vào lửa"
    ],
    wrong: [
      "Để khăn gần bếp lửa cho khô là một nguyên nhân gây cháy đấy! Em hãy để khăn ra xa nhé!", // L4 tr.9
      "Vải rất dễ bắt lửa nên khăn không làm lửa nhỏ đi, mà làm lửa cháy to hơn đấy!", // L4 tr.5
      "Chưa chạm vào lửa, khăn vẫn có thể cháy vì gặp hơi nóng của bếp! Em hãy để khăn ra xa nhé!" // L4 tr.5, 18
    ],
    why: "Khăn vải là vật dễ cháy nên cần được đặt cách xa nguồn lửa."
  }
];

window.TOPICS = {
  1: { name: "Nhận diện nguy cơ", color: "#F0643C", bg: "#FFEDE6" },
  2: { name: "Thoát hiểm",        color: "#2F7BEA", bg: "#E6F0FF" },
  3: { name: "Xử lý khói",        color: "#8A5BE0", bg: "#F1EAFF" }
};
