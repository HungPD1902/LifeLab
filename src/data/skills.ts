// Static content represented in the completed Figma library/search designs.
export const skills = [
  {
    title: 'An toàn khi có cháy',
    category: 'An toàn',
    description: 'Nhận biết và xử lý tình huống cháy nổ',
    progress: 60,
  },
  {
    title: 'An toàn khi ở nhà một mình',
    category: 'An toàn',
    description: 'Kỹ năng tự bảo vệ khi ở nhà',
    progress: 100,
  },
  {
    title: 'An toàn giao thông',
    category: 'An toàn',
    description: 'Quy tắc an toàn khi tham gia giao thông',
    progress: 0,
  },
  {
    title: 'Nấu ăn cơ bản',
    category: 'Tự lập',
    description: 'Học cách nấu những món đơn giản',
    progress: 0,
  },
  {
    title: 'Tập tiết kiệm tiền tiêu vặt',
    category: 'Tự lập',
    description: 'Biết để dành và tiêu tiền hợp lý',
    progress: 0,
  },
  {
    title: 'Tự chuẩn bị bữa sáng',
    category: 'Tự lập',
    description: 'Chủ động chăm sóc bản thân',
    progress: 0,
  },
  {
    title: 'Sơ cứu vết trầy xước',
    category: 'Sức khỏe',
    description: 'Xử lý vết thương nhẹ tại nhà',
    progress: 0,
  },
  {
    title: 'Ăn uống lành mạnh',
    category: 'Sức khỏe',
    description: 'Xây dựng thói quen tốt',
    progress: 0,
  },
  {
    title: 'Lắng nghe để hiểu bạn',
    category: 'Xã hội',
    description: 'Lắng nghe và chia sẻ',
    progress: 0,
  },
  {
    title: 'Kỹ năng giao tiếp nhóm',
    category: 'Xã hội',
    description: 'Giao tiếp và hợp tác',
    progress: 0,
  },
];

// Only the fire safety course has lessons so far. The other skills look the same on every
// list, but pressing them does nothing.
export const canLearn = (title: string) => title.toLowerCase().includes('cháy');
