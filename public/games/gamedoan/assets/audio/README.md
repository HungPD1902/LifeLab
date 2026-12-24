# Âm thanh của game

Các nguồn do người dùng chọn:

| Tệp | Nguồn | Phần sử dụng |
| --- | --- | --- |
| `pop.mp3` | [BUBBLE POP SOUND EFFECT - FREE — Sound FX](https://www.youtube.com/watch?v=Ge2zHoXskC8) | 1,80–2,10 giây, bỏ đoạn chờ đầu |
| `meow.mp3` | [Cat Meow Sound Effect — SoundEffectsFactory](https://www.youtube.com/watch?v=su6_bKJJk74) | 0,95–2,05 giây, tiếng meow đầu |
| `boba-date.mp3` | [boba date — Stream Cafe](https://www.youtube.com/watch?v=JOXUEZloyZE) | 3 phút đầu, fade ở hai đầu, phát lặp; dùng chung cho game 1, 2 và 4 |
| `countdown.mp3` | [15 Seconds · Animation Countdown Timer from 15 to 0 With Sound Effects 4k](https://www.youtube.com/watch?v=rXT92exWQNA) | 15 giây đầu lặp hai lần, giữ tốc độ gốc thành 30 giây. Nguồn ghi giấy phép Creative Commons Attribution |

Nguồn giữ nguyên tác giả; đây không phải âm thanh do dự án sáng tác. Tệp phát cục bộ để phản hồi chạm không phải chờ YouTube. `tests/prepare-audio.py` cắt/nén từ các MP3 nguồn theo video ID; công cụ chuẩn bị cần `imageio-ffmpeg`, game không cần thư viện ngoài.

`voice/` chứa 8 câu, mỗi nguy cơ một câu, đọc đúng nguyên văn dòng chữ nhỏ trong popup (`HAZARD_POPUP` trong `game.js`). Giọng "Trúc Ly" của [VieNeu-TTS v3 Turbo](https://github.com/pnnbao97/VieNeu-TTS) (Phạm Nguyễn Ngọc Bảo, giấy phép Apache 2.0), nâng tông 10% cho giống mascot. Sau khi đổi chữ, chạy `uv run scripts/make-voice.py` để tạo lại rồi tăng `?v=` của tệp trong `lessons.js`; giọng được tạo ngay trên máy, lúc chơi game chỉ phát MP3 đã lưu. Nếu tệp lỗi, `voice.js` thử giọng tiếng Việt của trình duyệt.

Âm lượng lưu riêng ở `safe-room-audio-v1`: nhạc nền, hiệu ứng và giọng đọc. Nhạc tự giảm khi thuyết minh, dừng khi thoát game/ẩn tab. Âm thanh bắt đầu sau thao tác của người chơi theo chính sách trình duyệt.

SFX đếm ngược phát trong 30 giây cuối theo âm lượng hiệu ứng. Vị trí phát bám đồng hồ chung: tạm dừng khi mở menu, sổ tay, gợi ý, mô phỏng hoặc ẩn tab; tiếp tục đúng vị trí khi chơi lại. Chạm nhầm làm giảm giờ sẽ chuyển ngay đến vị trí tương ứng. Hết giờ, kết thúc hoặc chơi lượt mới sẽ dừng nguồn cũ.

SFX được tải sớm, giải mã độc lập với lời gọi resume và thử mở khóa lại trên mỗi thao tác, kể cả sau khi AudioContext bị gián đoạn. Dùng lại player đã nạp khi chưa có buffer, giảm nhạc trong lúc phát pop/meow. Kiểm tra phục hồi ở `tests/audio-recovery.html` và chạm cảm ứng ở `tests/sfx-input.ps1`.
