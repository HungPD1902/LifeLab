# LifeLab — Source code game

Bản mã nguồn hiện tại đã xuất bản, gồm giao diện Game 2 và font/màu từ Figma.

## Chạy game
Mở `dist/index.html` bằng Chrome, Edge, Firefox hoặc Safari. Không cần cài đặt, không cần build. Hình ảnh và font đều được lưu trong source.

## Các file chính
- dist/index.html: cấu trúc giao diện.
- dist/game.js: bản đồ, điều khiển, luật chơi và pop-up.
- dist/style.css: bố cục và giao diện game.
- dist/design-system.css: font Capriola, Baloo 2 và bảng màu từ Figma.
- dist/assets/: hình ảnh, SVG, GIF và font. Giấy phép font nằm trong assets/fonts/.

## Điều khiển
Bấm “Bắt đầu nào!” để đóng hướng dẫn mở đầu. Dùng các nút trên màn hình, phím mũi tên hoặc W/A/S/D để di chuyển.

Game có 3 màn, dùng chung 30 lượt. Các tương tác gồm kiểm tra cửa, nhặt khăn, chọn lối thoát và mô phỏng gọi 114.

Mã nguồn: HTML, CSS và JavaScript thuần. Không cần thư viện ngoài.
