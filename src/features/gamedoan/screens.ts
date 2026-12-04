// The two HTML games of the "An toàn khi có cháy" course, played in lesson order.
export const games = {
  1: {
    folder: 'gamedoan',
    route: '/game',
    lesson: '/lesson-1',
    next: '/lesson-2',
    title: 'Truy tìm nguy cơ cháy',
    frameTitle: 'Game 1 · Truy tìm nguy cơ cháy',
    description: 'Ba căn phòng, tám nguy cơ. Tìm đủ trước khi hết 01:30.',
    background: '#fff',
  },
  2: {
    folder: 'escape',
    route: '/game-2',
    lesson: '/lesson-2',
    next: '/lesson-3',
    title: 'Giải cứu · Thoát hiểm',
    frameTitle: 'Game 2 · Giải cứu thoát hiểm',
    description: 'Ba màn mê cung, 30 lượt: kiểm tra cửa, nhặt khăn, gọi 114, chọn thang bộ.',
    background: '#c8c4e1',
  },
} as const;

export type GameNumber = keyof typeof games;
