// The four HTML games of the "An toàn khi có cháy" course, played in lesson order.
export const games = {
  1: {
    folder: 'gamedoan',
    route: '/game',
    lesson: '/lesson-1',
    next: '/lesson-2',
    title: 'Truy tìm nguy cơ cháy',
    frameTitle: 'Game 1 · Truy tìm nguy cơ cháy',
    description: 'Ba căn phòng, chín nguy cơ. Tìm đủ trước khi hết 03:00.',
    // Colours behind the status bar and the home bar: the game's own top and bottom edge.
    background: '#ACDCFB',
    backgroundBottom: '#E9DDFF',
    homeBand: true,
    // Game 1 runs under the status bar and the home bar itself (its room pans to the screen's
    // edges); the app passes it the safe-area insets instead of painting bands.
    fullBleed: true,
  },
  2: {
    folder: 'escape',
    route: '/game-2',
    lesson: '/lesson-2',
    next: '/lesson-3',
    title: 'Giải cứu · Thoát hiểm',
    frameTitle: 'Game 2 · Giải cứu thoát hiểm',
    description: 'Ba màn mê cung, 35 lượt: tránh lửa, nhặt khăn qua khói, gọi 114, ra thang bộ.',
    background: '#ACDCFB',
    backgroundBottom: '#E9DDFF',
    // Game 2's design runs to the bottom edge with the home bar over it, like Figma.
    homeBand: false,
    fullBleed: false,
  },
  3: {
    folder: 'khoi-doc',
    route: '/game-3',
    lesson: '/lesson-3',
    next: '/lesson-4',
    title: 'Thoát hiểm khỏi khói độc',
    frameTitle: 'Game 3 · Thoát hiểm khỏi khói độc',
    description: 'Năm tình huống có khói trong chung cư: chọn cách xử lý an toàn cùng Reddy.',
    background: '#050c18',
    backgroundBottom: '#050c18',
    homeBand: true,
    fullBleed: true,
  },
  4: {
    folder: 'kiem-tra',
    route: '/game-4',
    lesson: '/lesson-4',
    next: '/skill-detail',
    title: 'Kiểm tra kiến thức',
    frameTitle: 'Game 4 · Kiểm tra kiến thức',
    description: 'Mười câu hỏi ôn lại cả ba bài: nguy cơ cháy, thoát hiểm và xử lý khói.',
    background: '#fff',
    backgroundBottom: '#fff',
    homeBand: true,
    fullBleed: false,
  },
} as const;

export type GameNumber = keyof typeof games;
