const questions = [
  [
    'An toàn',
    'Bé thấy ổ điện đang bốc khói. Bé nên làm gì?',
    [
      'Tránh xa và gọi người lớn ngay',
      'Lấy nước dội vào ổ điện',
      'Rút phích cắm ra',
      'Thổi mạnh cho hết khói',
    ],
    0,
    'Ổ điện bốc khói rất nguy hiểm. Bé hãy tránh xa và gọi người lớn ngay!',
  ],
  [
    'Tự lập',
    'Tối nay bé cần chuẩn bị cặp cho ngày mai. Bé bắt đầu từ đâu?',
    [
      'Xem thời khóa biểu rồi chọn sách vở',
      'Cho tất cả sách vào cặp',
      'Chờ đến lúc sắp đi học',
      'Để bố mẹ xếp cặp thay',
    ],
    0,
    'Xem thời khóa biểu giúp bé mang đủ đồ mà cặp vẫn nhẹ.',
  ],
  [
    'Sức khỏe',
    'Vừa chơi ngoài sân về, bé định ăn một quả táo. Bé nên làm gì trước?',
    [
      'Lau tay vào áo',
      'Ăn ngay cho đỡ đói',
      'Rửa tay với xà phòng và rửa táo',
      'Chỉ lau quả táo vào áo',
    ],
    2,
    'Tay sạch và trái cây sạch giúp bé giữ gìn sức khỏe.',
  ],
  [
    'Xã hội',
    'Bé thấy một bạn mới đang ngồi một mình trong giờ ra chơi. Bé sẽ nói gì?',
    [
      'Bạn chơi cùng chúng mình nhé?',
      'Bạn không được chơi đâu!',
      'Bạn đi chỗ khác đi!',
      'Mình chỉ chơi với bạn cũ thôi!',
    ],
    0,
    'Một lời mời thân thiện có thể giúp bạn mới bớt ngại.',
  ],
];
const el = (id) => document.getElementById(id);
const menu = el('menu'),
  nav = el('nav');
function toggle(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? '×' : '☰';
}
menu.onclick = () => toggle(!nav.classList.contains('open'));
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) toggle(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggle(false);
    menu.focus();
  }
});
const next = el('next'),
  answers = el('answers');
const art = [
  'games/gamedoan/assets/visual/popup/socket.webp',
  'lifelab/layer2.png',
  'lifelab/layer3.png',
  'lifelab/layer4.png',
];
const buddies = [
  'games/kiem-tra/img/mascot_new.png',
  'lifelab/mascot-tu-lap.png',
  'lifelab/mascot-suc-khoe.png',
  'lifelab/mascot-xa-hoi.png',
];
let first, step, score, chosen, checked, timer, started;
function beginTimer() {
  if (timer) return;
  started = Date.now();
  timer = setInterval(() => {
    const seconds = Math.floor((Date.now() - started) / 1000);
    el('time').textContent = [Math.floor(seconds / 60), seconds % 60]
      .map((n) => String(n).padStart(2, '0'))
      .join(':');
  }, 1000);
}
function show() {
  const done = step === questions.length;
  const index = (first + step) % questions.length;
  const [topic, question, options] = questions[index];
  chosen = -1;
  checked = false;
  el('feedback').replaceChildren();
  el('game').className = done ? 'complete' : '';
  el('figure').src = done ? 'lifelab/onb3.png' : art[index];
  el('figure').className = done ? 'finish' : 'f' + (index + 1);
  el('figure').parentElement.dataset.topic = done ? 'Hoàn thành' : topic;
  el('buddy').src = done ? 'lifelab/avatar.png' : buddies[index];
  el('question').textContent = done
    ? 'Bé trả lời đúng ' + score + ' trong ' + questions.length + ' câu!'
    : question;
  answers.replaceChildren();
  next.disabled = !done;
  next.textContent = done ? 'Chơi lại' : 'Kiểm tra';
  if (done) return;
  el('track').children[step].className = 'filled';
  options.forEach((label, i) => {
    const button = document.createElement('button');
    button.textContent = label;
    button.setAttribute('aria-pressed', 'false');
    button.onclick = () => {
      beginTimer();
      chosen = i;
      for (const option of answers.children)
        option.setAttribute('aria-pressed', String(option === button));
      next.disabled = false;
    };
    answers.append(button);
  });
}
function check() {
  const [, , , correct, why] = questions[(first + step) % questions.length];
  const ok = chosen === correct;
  checked = true;
  if (ok) score++;
  if (step === questions.length - 1) clearInterval(timer);
  el('score').textContent = score + '/' + questions.length;
  for (const option of answers.children) option.disabled = true;
  answers.children[chosen].className = ok ? 'right' : 'wrong';
  answers.children[correct].className = 'right';
  el('track').children[step].className = ok ? 'right' : 'wrong';
  el('game').className = ok ? 'success' : 'retry';
  const message = document.createElement('strong');
  message.textContent = ok ? '✓ Chính xác!' : 'Chưa đúng rồi!';
  el('feedback').replaceChildren(message, why);
  next.textContent = step === questions.length - 1 ? 'Xem kết quả' : 'Tiếp tục';
  if (next.getBoundingClientRect().bottom > innerHeight) next.scrollIntoView({ block: 'nearest' });
}
function start(i) {
  clearInterval(timer);
  timer = null;
  first = i;
  step = score = 0;
  el('time').textContent = '00:00';
  el('score').textContent = '0/' + questions.length;
  el('track').replaceChildren(...questions.map(() => document.createElement('span')));
  show();
}
function focusGame() {
  (answers.firstChild || next).focus({ preventScroll: true });
  el('game').scrollIntoView({ block: 'center' });
}
next.onclick = () => {
  if (step === questions.length) start(first);
  else if (!checked) return check();
  else {
    step++;
    show();
  }
  focusGame();
};
document.querySelectorAll('.cards button').forEach(
  (button, i) =>
    (button.onclick = () => {
      start(i);
      beginTimer();
      focusGame();
    }),
);
document.querySelectorAll('a[href="#tro-choi"]').forEach((link) =>
  link.addEventListener('click', () => {
    if (!checked && step < questions.length) beginTimer();
  }),
);
start(0);
