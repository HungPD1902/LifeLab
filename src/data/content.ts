export const categories = [
  {
    name: 'Tự lập',
    icon: 'home',
    count: 12,
    done: 6,
    description: 'Chăm sóc bản thân',
    fullDescription: 'Tự tin chăm sóc bản thân và chủ động trong cuộc sống.',
  },
  {
    name: 'An toàn',
    icon: 'shield',
    count: 8,
    done: 2,
    description: 'Nhận biết và xử lý nguy cơ',
    fullDescription: 'Nhận biết nguy hiểm và biết cách xử lý trong các tình huống thường gặp.',
  },
  {
    name: 'Sức khỏe',
    icon: 'heart',
    count: 10,
    done: 4,
    description: 'Xây dựng thói quen tốt',
    fullDescription: 'Xây dựng thói quen tốt và chăm sóc sức khỏe mỗi ngày.',
  },
  {
    name: 'Xã hội',
    icon: 'users',
    count: 9,
    done: 3,
    description: 'Giao tiếp và ứng xử',
    fullDescription: 'Học cách lắng nghe, chia sẻ và kết nối với mọi người.',
  },
] as const;
export type Task = {
  id: string;
  title: string;
  category: string;
  className: string;
  progress: number;
  due: string;
  status: 'Đang làm' | 'Chưa làm' | 'Đã hoàn thành';
  description?: string;
};
export const tasks: Task[] = [
  {
    id: '0',
    title: 'Thực hành an toàn khi có cháy',
    category: 'An toàn',
    className: 'Lớp kỹ năng 3A',
    progress: 40,
    due: '15/10/2026',
    status: 'Đang làm',
  },
  {
    id: '1',
    title: 'Tập tiết kiệm tiền tiêu vặt',
    category: 'Tự lập',
    className: 'Lớp kỹ năng 3B',
    progress: 0,
    due: '22/10/2026',
    status: 'Chưa làm',
  },
  {
    id: '2',
    title: 'Kỹ năng giao tiếp nhóm',
    category: 'Xã hội',
    className: 'Lớp kỹ năng 2E',
    progress: 100,
    due: '11/10/2026',
    status: 'Đã hoàn thành',
  },
];
export const lessons = [
  'Nhận biết nguy cơ cháy nổ',
  'Kỹ năng thoát hiểm cơ bản',
  'Xử lý tình huống',
  'Kiểm tra kiến thức',
];
export const members = [
  { name: 'Nguyễn Văn An', progress: 80, role: 'Lớp trưởng' },
  { name: 'Lê Bảo Ngọc', progress: 40, role: 'Học viên' },
  { name: 'Trần Gia Huy', progress: 0, role: 'Học viên' },
];
export const items = [
  // `art`: the category's mascot wearing the item (Figma "Trang bị mascot").
  {
    name: 'Phao bơi',
    category: 'An toàn',
    kind: 'Đồ dùng',
    unlocked: true,
    art: require('../../assets/figma/outfit-phao-boi.png'),
  },
  {
    name: 'Khiên bảo vệ',
    category: 'An toàn',
    kind: 'Trang phục',
    unlocked: true,
    art: require('../../assets/figma/outfit-khien-bao-ve.png'),
  },
  { name: 'Mũ đầu bếp', category: 'Sức khỏe', kind: 'Phụ kiện', unlocked: false, art: undefined },
  {
    name: 'Phụ kiện tình bạn',
    category: 'Xã hội',
    kind: 'Phụ kiện',
    unlocked: false,
    art: undefined,
  },
] as const;
