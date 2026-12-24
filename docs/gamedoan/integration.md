# Hai game trong LifeLab

Cập nhật 04/12/2026. Kỹ năng **An toàn khi có cháy** chơi xuyên suốt hai game:

```
Bài 1 ──Bắt đầu chơi──▶ /game (Game 1) ──thắng: Tiếp tục Bài 2──▶ Bài 2
Bài 2 ──Bắt đầu chơi──▶ /game-2 (Game 2) ──thắng: Tiếp tục Bài 3──▶ Bài 3 ▶ Bài 4 ▶ Kết quả
```

Nút ‹ trong mỗi game quay về bài tương ứng. Thua thì chỉ có nút chơi lại.

| | Game 1 · Truy tìm nguy cơ cháy | Game 2 · Giải cứu thoát hiểm |
| --- | --- | --- |
| Nguồn | Bản đã cập nhật design mới: https://gamedoan.vercel.app | Thư mục Drive "Sourrce code game 2" (bản chạy: giai-cuu-lifelab…chatgpt.site) |
| Thư mục | `public/games/gamedoan/` | `public/games/escape/` |
| Route | `/game` | `/game-2` |
| Luật chơi | 3 phòng, 8 nguy cơ, 01:30; chạm nhầm −5 giây, gợi ý (1 lần mỗi lượt chơi, xem xong nút tự ẩn) phải xem quảng cáo | 3 màn mê cung, 30 lượt dùng chung; kiểm tra cửa, nhặt khăn, gọi 114, chọn thang bộ |

`/gamedoan` liệt kê hai game. `/gamedoan/play` (đường dẫn cũ) chuyển sang `/game`.

## Mã nguồn

- `index.html`, JS, CSS và `assets/` của mỗi game giữ nguyên như bản phát hành.
- `lifelab-bridge.js` (mỗi game một file) nối game với app qua `postMessage`
  (`lifelab:game:back`, `lifelab:game:continue`, `lifelab:game:result`):
  - Game 1: nút ‹ về Bài 1 thay vì mở menu tạm dừng; màn Kết quả khi thắng có thêm nút **Tiếp tục Bài 2**.
    Cầu nối cũng thay cơ chế zoom: `portrait.css` của bản gốc ép phòng về đúng 1.6× (có transition) và
    khóa cuộn, nên chụm/tách bị giật và không kéo được khi đã zoom. Bản trong LifeLab zoom như xem ảnh:
    chụm/tách 1×–3× theo điểm giữa hai ngón (quá giới hạn thì co giãn nhẹ rồi bật về), kéo một ngón có
    trượt theo đà và mép mềm, chạm đúp vào chỗ trống phóng to đúng chỗ chạm (chạm đúp lần nữa để thu nhỏ),
    nút kính lúp dưới nút gợi ý để phóng to/xem toàn phòng; gợi ý tự zoom tới vùng cần xem.
    Thao tác zoom không bao giờ tính là chạm nhầm (không bị trừ giờ).
    Bản độc lập `index.html` (và link Vercel của game 1) vẫn còn lỗi này.
  - Game 2: biểu tượng ‹ thành nút về Bài 2; hộp thoại thắng có thêm nút **Tiếp tục Bài 3**;
    tiêu đề "Bài 2: Nhận biết" của bản gốc đổi thành "Bài 2: Thoát hiểm" cho khớp tên bài trong khóa học.
- `lifelab.html`: tạo từ `index.html` bằng `node scripts/prepare-gamedoan.mjs`, chỉ thêm script cầu nối.
  Khi thay bản game mới, chép đè các file rồi chạy lại lệnh này.
- `src/features/gamedoan/`: danh sách game (`screens.ts`) và lớp Expo DOM hiển thị game trong iframe riêng.
  Rời màn chơi sẽ tháo iframe để dừng timer, nhạc và thuyết minh.
- Ảnh xem trước Bài 2: `assets/games/escape-map.png`, cắt từ `Map 3.PNG` của game 2.

Bản game 1 mới chỉ còn màn chơi, Kết quả và Xem lại; các màn Thư viện/Bài học/Kiểm tra cũ của
GameDoAn đã bỏ khỏi bản HTML vì app LifeLab đã có các màn đó. Bộ test HTML cũ trong
`public/games/gamedoan/tests/` kiểm tra các màn đã bỏ nên đã được xóa.

## Nền tảng

Expo SDK 58 hỗ trợ Expo DOM và đóng gói `public/` vào binary native, nên không cần server game riêng.
Public assets của DOM chưa hỗ trợ EAS Update: thay đổi tài nguyên game cần build binary mới.
Tài liệu: https://docs.expo.dev/guides/dom-components/.

Kiểm tra: `npm run lint`, `npm run typecheck`, `npm run export:all`, `npm run test:e2e`
(`tests/gamedoan.spec.ts` chơi hết 3 màn game 2 và kiểm tra cả luồng chuyển bài).
Kiểm tra web và xuất bundle không thay thế việc chạy thử WebView/audio/cử chỉ trên thiết bị Android/iOS thật.
