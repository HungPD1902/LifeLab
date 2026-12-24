// "Kiến thức bài học" on the "Kết quả" screen: what each lesson's game teaches, in the words of
// the game itself (game 1's hazard popups, game 3's right answers, game 4's questions.js).
import type { ImageSourcePropType } from 'react-native';
import type { GameNumber } from './screens';

export type Knowledge = { title: string; text: string; image: ImageSourcePropType };

const pictures = {
  socket: require('../../../assets/figma/knowledge/hazard-1.webp'),
  cigarette: require('../../../assets/figma/knowledge/hazard-2.webp'),
  wire: require('../../../assets/figma/knowledge/hazard-3.webp'),
  charging: require('../../../assets/figma/knowledge/hazard-4.webp'),
  iron: require('../../../assets/figma/knowledge/hazard-5.webp'),
  matches: require('../../../assets/figma/knowledge/hazard-6.webp'),
  stove: require('../../../assets/figma/knowledge/hazard-7.webp'),
  kettle: require('../../../assets/figma/knowledge/hazard-8.webp'),
  phone: require('../../../assets/figma/knowledge/escape-phone.webp'),
  towel: require('../../../assets/figma/knowledge/escape-towel.webp'),
  fire: require('../../../assets/figma/knowledge/escape-fire.webp'),
  door: require('../../../assets/figma/knowledge/escape-door.webp'),
  stairs: require('../../../assets/figma/knowledge/escape-stairs.webp'),
  lift: require('../../../assets/figma/knowledge/escape-lift.webp'),
  call: require('../../../assets/figma/knowledge/smoke-1.webp'),
  gap: require('../../../assets/figma/knowledge/smoke-2.webp'),
  low: require('../../../assets/figma/knowledge/smoke-3.webp'),
  balcony: require('../../../assets/figma/knowledge/smoke-4.webp'),
  wave: require('../../../assets/figma/knowledge/smoke-5.webp'),
  quiz1: require('../../../assets/figma/knowledge/quiz-1.webp'),
  quiz2: require('../../../assets/figma/knowledge/quiz-2.webp'),
  quiz3: require('../../../assets/figma/knowledge/quiz-3.webp'),
  quiz4: require('../../../assets/figma/knowledge/quiz-4.webp'),
  quiz5: require('../../../assets/figma/knowledge/quiz-5.webp'),
  quiz6: require('../../../assets/figma/knowledge/quiz-6.webp'),
  quiz7: require('../../../assets/figma/knowledge/quiz-7.webp'),
  quiz8: require('../../../assets/figma/knowledge/quiz-8.webp'),
  quiz9: require('../../../assets/figma/knowledge/quiz-9.webp'),
  quiz10: require('../../../assets/figma/knowledge/quiz-10.webp'),
} satisfies Record<string, ImageSourcePropType>;

const item = (picture: keyof typeof pictures, title: string, text: string): Knowledge => ({
  title,
  text,
  image: pictures[picture],
});

export const knowledge: Record<GameNumber, Knowledge[]> = {
  1: [
    item('socket', 'Ổ cắm điện quá tải', 'Nhắc người lớn rút bớt phích cắm không dùng'),
    item('cigarette', 'Tàn thuốc rơi trên thảm', 'Nhắc người lớn dập tắt hẳn thuốc vào gạt tàn'),
    item('wire', 'Dây điện bị hở, đứt gãy', 'Không được chạm vào, gọi người lớn sửa ngay'),
    item('charging', 'Sạc thiết bị trên giường', 'Sạc máy trên bàn thoáng và rút điện khi đầy pin'),
    item(
      'iron',
      'Để quên bàn là đang bật',
      'Nhắc người lớn tắt nút và rút phích cắm khi không sử dụng',
    ),
    item(
      'matches',
      'Diêm ở vị trí trong tầm tay trẻ',
      'Không được nghịch và phải nhờ người lớn cất lên cao',
    ),
    item('stove', 'Bếp bật không có người trông', 'Nhờ người lớn tắt bếp hoặc quay lại trông bếp'),
    item(
      'kettle',
      'Bình đun nước chưa rút điện',
      'Không được chạm vào, nhắc người lớn rút phích cắm',
    ),
  ],
  2: [
    item('phone', 'Gọi ngay cho 114', 'Báo tình trạng cháy cho các chú cảnh sát biết'),
    item('fire', 'Không đi vào lửa', 'Quan sát và chọn đường ngắn nhất không có lửa'),
    item('towel', 'Dùng khăn tay ẩm', 'Che mũi để tránh hít phải khói độc khi thoát hiểm'),
    item('door', 'Không mở cửa nóng', 'Sau cửa có lửa, bé hãy tìm cửa khác để thoát'),
    item('lift', 'Không đi thang máy', 'Thang máy có thể mất điện và kẹt giữa các tầng'),
    item('stairs', 'Đi thang bộ để thoát', 'Khi có cháy, luôn đi thang bộ xuống tầng'),
  ],
  3: [
    item('call', 'Giữ cửa đóng và gọi 114', 'Cửa đóng giúp chặn khói độc và hơi nóng vào phòng'),
    item('gap', 'Bịt kín khe cửa', 'Chèn khăn, vải thấm nước vào khe để ngăn khói'),
    item('low', 'Cúi thấp khi di chuyển', 'Men theo bờ tường để tránh hít phải khói độc'),
    item('balcony', 'Đóng cửa ra ban công', 'Đóng cửa phía sau lưng để khói không tràn ra'),
    item('wave', 'Vẫy khăn và gọi to', 'Giúp lính cứu hoả dễ nhìn thấy bé hơn'),
  ],
  4: [
    item('quiz1', 'Ổ cắm điện bốc khói', 'Không chạm vào, tránh xa và báo ngay cho người lớn'),
    item('quiz2', 'Báo cháy gọi số 114', 'Khi đã ở nơi an toàn, gọi 114 và nói rõ địa chỉ'),
    item('quiz3', 'Đi cầu thang bộ', 'Khi cháy, thang máy có thể mất điện và làm em mắc kẹt'),
    item('quiz4', 'Sạc xong rồi mới dùng', 'Vừa sạc vừa chơi game làm điện thoại nóng lên'),
    item('quiz5', 'Tay nắm cửa rất nóng', 'Giữ cửa đóng và tìm lối khác an toàn'),
    item('quiz6', 'Cúi thấp khi gặp khói', 'Khói nóng bay lên cao, gần mặt sàn ít khói hơn'),
    item('quiz7', 'Tránh lối đi đầy khói', 'Khăn ẩm không thể ngăn hết khói độc'),
    item('quiz8', 'Ngửi thấy mùi gas', 'Không bật quạt, đèn. Rời khỏi bếp và báo người lớn ngay'),
    item('quiz9', 'Khói lọt qua khe cửa', 'Giữ cửa đóng, chèn khăn ẩm vào khe và gọi 114'),
    item('quiz10', 'Khăn vải đặt sát bếp', 'Khăn dễ bắt lửa, cần để xa nguồn lửa'),
  ],
};
