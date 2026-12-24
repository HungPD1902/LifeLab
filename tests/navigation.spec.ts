import { test, expect } from '@playwright/test';
import { readFileSync, mkdirSync } from 'node:fs';
import { screenMeta } from '../src/data/screens';

test('every Figma screen frame has a unique route', () => {
  const xml = readFileSync('docs/figma/wireframe.xml', 'utf8');
  const ids = [...xml.matchAll(/^    <frame id="([\d:]+)"/gm)].map((m) => m[1]);
  const mapped = Object.values(screenMeta)
    .map((m) => m.node)
    .filter(Boolean);
  expect(ids.length).toBe(57);
  expect(new Set(mapped).size).toBe(mapped.length);
  // "Splash logo" and "Chi tiết nv" were dropped from the app after the wireframe.
  const dropped = ['173:800', '313:1105'];
  expect(ids.filter((id) => !mapped.includes(id as (typeof mapped)[number]))).toEqual(dropped);
});

test('onboarding, registration, main tabs and profile navigate', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Tiếp tục', exact: true }).waitFor();
  await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
  await expect(page).toHaveURL(/onboarding-2/);
  await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
  await expect(page).toHaveURL(/onboarding-3/);
  await page.getByRole('button', { name: 'Bắt đầu học', exact: true }).click();
  await page.getByRole('button', { name: 'Đăng ký', exact: true }).click();
  await page.getByRole('textbox', { name: 'Họ và tên', exact: true }).fill('Ngọc Anh');
  await page.getByRole('checkbox').click();
  await page.getByRole('button', { name: 'Đăng ký', exact: true }).click();
  await page.getByLabel('Mã xác thực', { exact: true }).fill('123456');
  await page.getByRole('button', { name: 'Xác nhận', exact: true }).click();
  await expect(
    page.getByRole('img', { name: /^Đăng ký thành công!/ }).filter({ visible: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Bắt đầu học', exact: true }).click();
  // A new account picks its mascot and goes straight to the home page, not back to the login.
  await expect(page).toHaveURL(/\/choose-mascot$/);
  await page.getByRole('radio', { name: 'Mascot An toàn', exact: true }).click();
  await page.getByRole('button', { name: 'Lưu', exact: true }).click();
  await expect(page).toHaveURL(/\/home$/);
  for (const [tab, path] of [
    ['Kỹ năng', '/skills'],
    ['Lớp học', '/classes'],
    ['Trang chủ', '/home'],
  ]) {
    await page.getByRole('tab', { name: tab, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(path + '$'));
  }
  await page.getByRole('button', { name: 'Mở hồ sơ', exact: true }).click();
  await expect(page).toHaveURL(/\/profile$/);
  await page.goBack();
  await expect(page.getByText('Xin chào bạn').filter({ visible: true })).toBeVisible();
});

test('task filter and lessons open the game before the assessment preview', async ({ page }) => {
  await page.goto('/tasks');
  const taskCards = page.getByText('Thực hành an toàn khi có cháy', { exact: true });
  await expect(taskCards.filter({ visible: true })).toBeVisible();
  await page.getByRole('button', { name: 'Hoàn thành', exact: true }).click();
  await expect(taskCards.filter({ visible: true })).toHaveCount(0);
  await page.goto('/skills');
  await page.getByRole('button', { name: 'An toàn', exact: true }).click();
  await expect(page).toHaveURL(/skill-category/);
  await page
    .getByRole('button', { name: 'An toàn khi có cháy', exact: true })
    .filter({ visible: true })
    .click();
  await page.getByRole('button', { name: 'Bắt đầu học', exact: true }).click();
  await expect(page).toHaveURL(/lesson-1/);
  await page.getByRole('button', { name: 'Bắt đầu học', exact: true }).click();
  await expect(page).toHaveURL(/\/game(?:\?|$)/);
  await expect(page.frameLocator('iframe').locator('#game-screen')).toBeVisible();
  await page
    .frameLocator('iframe')
    .getByRole('button', { name: /Bắt đầu/i })
    .click();
  // The game's back button pauses first; leaving is one of its choices.
  await page.frameLocator('iframe').getByRole('button', { name: 'Quay lại', exact: true }).click();
  await page
    .frameLocator('iframe')
    .getByRole('button', { name: 'Thoát trò chơi', exact: true })
    .click();
  await expect(page).toHaveURL(/skill-detail/);
  // The next lessons look locked until the one before is done, but they open and play.
  await page
    .getByRole('button', { name: 'Kiểm tra - Chưa mở khoá', exact: true })
    .filter({ visible: true })
    .click();
  await expect(page).toHaveURL(/lesson-4/);
  await page.goto('/lesson-2');
  await expect(
    page.getByText('Bài 2: Kỹ năng thoát hiểm cơ bản', { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Chưa mở khoá', exact: true }).click();
  await expect(page).toHaveURL(/\/game-?2(?:\?|$)/);
  await expect(page.locator('iframe')).toBeVisible();
});

// Leaving a game goes to the 4 lessons; back from them goes to where the course was opened.
for (const { from, open, home } of [
  { from: '/home', open: ['An toàn', 'An toàn khi có cháy'], home: /\/home$/ },
  { from: '/home', open: ['Thực hành an toàn khi có cháy'], home: /\/home$/ },
  { from: '/tasks', open: ['Thực hành an toàn khi có cháy'], home: /\/tasks$/ },
  { from: '/skills', open: ['An toàn', 'An toàn khi có cháy'], home: /\/skill-category/ },
]) {
  test(`a game opened from ${from} by ${open.join(' › ')} leaves to the lessons, then there`, async ({
    page,
  }) => {
    // One lesson done and a game played, so the home page shows its task cards.
    await page.addInitScript(() => {
      sessionStorage.setItem('lifelab.lessonsDone', '1');
      sessionStorage.setItem('lifelab.played', '1');
    });
    await page.goto(from);
    const press = async (name: string) => {
      const button = page.getByRole('button', { name, exact: true }).filter({ visible: true });
      await expect(button.first()).toBeVisible();
      await button.first().evaluate((el: HTMLElement) => el.click());
    };
    const play = async () => {
      await press('Tiếp tục học');
      await expect(page).toHaveURL(/lesson-2/);
      await press('Bắt đầu học');
      await expect(page).toHaveURL(/game-2/);
      const game = page.frameLocator('iframe');
      await game.getByRole('button', { name: /Bắt đầu/ }).click();
      return game;
    };
    for (const name of open) await press(name);
    const game = await play();
    await game
      .getByRole('button', { name: 'Quay lại', exact: true })
      .evaluate((el: HTMLElement) => el.click());
    await game.getByRole('button', { name: 'Thoát trò chơi', exact: true }).click();
    await expect(page).toHaveURL(/skill-detail/);
    await expect(page.locator('iframe')).toHaveCount(0);
    await press('Quay lại');
    await expect(page).toHaveURL(home);
  });
}

// The phone's (or browser's) own back button leaves a game for the 4 lessons too.
for (const [lesson, game] of [
  [/^Nhận biết - /, /\/game(?:\?|$)/],
  [/^Kỹ năng thoát hiểm - /, /game-2/],
  [/^Xử lý tình huống - /, /game-3/],
  [/^Kiểm tra - /, /game-4/],
]) {
  test(`the device back button leaves ${game.source} for the 4 lessons`, async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('lifelab.lessonsDone', '4'));
    await page.goto('/home');
    const press = (name: string | RegExp) =>
      page.getByRole('button', { name, exact: true }).filter({ visible: true }).first().click();
    await press('An toàn');
    await press('An toàn khi có cháy');
    await press(lesson);
    await press('Bắt đầu học');
    await expect(page).toHaveURL(game);
    await expect(page.locator('iframe')).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/skill-detail/);
    await expect(page.locator('iframe')).toHaveCount(0);
    await press('Quay lại');
    await expect(page).toHaveURL(/\/home$/);
  });
}

test('a group page opened from the home page goes back to it', async ({ page }) => {
  await page.goto('/home');
  const press = (name: string) =>
    page.getByRole('button', { name, exact: true }).filter({ visible: true }).click();
  await press('An toàn');
  await expect(page).toHaveURL(/skill-category/);
  await press('Quay lại');
  await expect(page).toHaveURL(/\/home$/);
});

test('create a class, create a task and reject a pending member', async ({ page }) => {
  await page.goto('/classes');
  await page.getByRole('button', { name: 'Tạo lớp', exact: true }).click();
  await expect(page).toHaveURL(/class-create/);
  await expect(page.getByRole('textbox', { name: 'Tên lớp', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Tạo lớp', exact: true }).click();
  await expect(page.getByText('Vui lòng nhập tên lớp.').filter({ visible: true })).toBeVisible();
  await page.getByRole('textbox', { name: 'Tên lớp', exact: true }).fill('Lớp LifeLab 2026');
  await page.getByRole('button', { name: 'Tạo lớp', exact: true }).click();
  await expect(
    page.getByRole('img', { name: 'Mã QR để tham gia lớp Lớp LifeLab 2026' }),
  ).toBeVisible();
  await page.getByLabel('Đóng hộp thoại', { exact: true }).click({ position: { x: 5, y: 5 } });
  await expect(page).toHaveURL(/class-detail/);
  await expect(
    page.getByText('Lớp LifeLab 2026', { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Nhiệm vụ', exact: true }).click();
  await page.getByRole('button', { name: 'Tạo nhiệm vụ', exact: true }).click();
  await page.getByRole('textbox', { name: 'Tên nhiệm vụ', exact: true }).fill('Dọn góc học tập');
  await page.getByRole('button', { name: 'Tạo nhiệm vụ', exact: true }).click();
  await expect(
    page.getByText('Dọn góc học tập', { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Dọn góc học tập', exact: true }).click();
  await expect(
    page.getByText('Dọn góc học tập', { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Chỉnh sửa', exact: true }).click();
  await page
    .getByRole('textbox', { name: 'Tên nhiệm vụ', exact: true })
    .fill('Sắp xếp góc học tập');
  await page.getByRole('button', { name: 'Lưu thay đổi', exact: true }).click();
  await expect(
    page.getByText('Sắp xếp góc học tập', { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await expect(
    page.getByText('Dọn góc học tập', { exact: true }).filter({ visible: true }),
  ).toHaveCount(0);
  await page.goto('/class-pending');
  await page.getByRole('button', { name: 'Từ chối', exact: true }).first().click();
  await expect(
    page.getByText('Từ chối thành viên?', { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Huỷ', exact: true }).click();
  await expect(
    page.getByText('Nguyễn Minh Anh', { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Từ chối', exact: true }).first().click();
  await expect(
    page.getByText('Từ chối thành viên?', { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Từ chối', exact: true }).last().click();
  await expect(
    page.getByText('Nguyễn Minh Anh', { exact: true }).filter({ visible: true }),
  ).toHaveCount(0);
});

test('join code validation, request success, equipment and profile edit', async ({ page }) => {
  await page.goto('/class-code');
  await page.getByRole('button', { name: 'Tìm lớp', exact: true }).click();
  await expect(
    page.getByText('Mã lớp gồm 6 ký tự. Thử ABC123.').filter({ visible: true }),
  ).toBeVisible();
  await page.getByRole('textbox', { name: 'Mã lớp', exact: true }).fill('ABC123');
  await page.getByRole('button', { name: 'Tìm lớp', exact: true }).click();
  await page.getByRole('button', { name: 'Gửi yêu cầu', exact: true }).click();
  await expect(
    page.getByText('Gửi yêu cầu thành công', { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await page.goto('/collection');
  await page.getByRole('button', { name: 'Trang bị', exact: true }).click();
  await expect(
    page.getByText('Đang sử dụng', { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await page.goto('/profile-edit');
  await page.getByRole('textbox', { name: 'Họ và tên', exact: true }).fill('Minh Anh');
  await page.getByRole('button', { name: 'Lưu thay đổi', exact: true }).click();
  await expect(page.getByText('Minh Anh', { exact: true }).filter({ visible: true })).toBeVisible();
});

test('every route renders without runtime errors or horizontal overflow', async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const id of Object.keys(screenMeta)) {
    await page.goto(id === 'splash' ? '/' : '/' + id);
    if (id === 'game' || id === 'game-2') {
      await expect(
        page.frameLocator('iframe').getByRole('button', { name: /Bắt đầu/i }),
      ).toBeVisible();
    } else {
      await expect(page.locator('#root')).not.toBeEmpty();
    }
    await expect(page.locator('body')).not.toBeEmpty();
    await expect(
      page.getByText('Không tìm thấy màn hình', { exact: true }).filter({ visible: true }),
    ).toHaveCount(0);
    await expect(page.locator('body')).not.toContainText('Uncaught Error');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      id,
    ).toBe(true);
  }
  expect(errors).toEqual([]);
});

test('capture the four main UI screens at design size', async ({ page }) => {
  mkdirSync('docs/preview', { recursive: true });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const name of ['home', 'skills', 'classes', 'profile']) {
    await page.goto('/' + name);
    await (
      name === 'profile'
        ? page.getByText('Thành tích học tập').filter({ visible: true })
        : page.getByRole('tab', {
            name: { home: 'Trang chủ', skills: 'Kỹ năng', classes: 'Lớp học' }[name]!,
            exact: true,
          })
    ).waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `docs/preview/${name}.png` });
  }
});

test('regression: selecting a member class keeps the owner class in the list', async ({ page }) => {
  await page.goto('/classes-list');
  await page.getByRole('button').filter({ hasText: 'Lớp Nấu ăn cơ bản' }).click();
  await expect(
    page.getByText('Thông tin lớp', { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Quay lại', exact: true }).click();
  await expect(
    page.getByText('Lớp Kỹ năng sinh tồn', { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await expect(
    page.getByText('Lớp Nấu ăn cơ bản', { exact: true }).filter({ visible: true }),
  ).toHaveCount(1);
});

test('regression: mascot selection is preserved in customization', async ({ page }) => {
  await page.goto('/profile');
  // The mascot on "Tài khoản" opens the choice of mascots; the shirt there opens the outfits.
  await page.getByRole('button', { name: 'Mascot của tôi', exact: true }).click();
  await expect(page).toHaveURL(/\/mascot-detail$/);
  await page.getByRole('radio', { name: 'Mascot Tự lập', exact: true }).click();
  await page.getByRole('button', { name: 'Đổi trang phục', exact: true }).click();
  await expect(page).toHaveURL(/\/mascot$/);
  // The name is both the page title and under the mascot.
  await expect(page.getByText('Tự lập', { exact: true }).filter({ visible: true })).toHaveCount(2);
  // Only "An toàn" has outfits: the swim ring is on, the shield can be put on instead.
  await expect(page.getByText('Mascot này chưa có trang phục.')).toBeVisible();
  await page.getByRole('button', { name: 'Mascot tiếp theo' }).filter({ visible: true }).click();
  await expect(page.getByRole('button', { name: 'Phao bơi', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Khiên bảo vệ', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Trang bị', exact: true }).click();
  await expect(page.getByText('Đã trang bị', { exact: true })).toHaveCount(1);
  await page.getByRole('button', { name: 'Mascot trước' }).filter({ visible: true }).click();
  await page
    .getByRole('button', { name: 'Đổi mascot', exact: true })
    .filter({ visible: true })
    .click();
  await expect(page).toHaveURL(/\/mascot-detail$/);
  await expect(page.getByRole('radio', { name: 'Mascot Tự lập', exact: true })).toBeChecked();
  await page.getByRole('button', { name: 'Lưu', exact: true }).click();
  await expect(page).toHaveURL(/\/profile$/);
  // The saved mascot is still the learner's after a reload.
  await page.reload();
  await page.getByRole('button', { name: 'Mascot của tôi', exact: true }).click();
  await expect(page.getByRole('radio', { name: 'Mascot Tự lập', exact: true })).toBeChecked();
});

test('only the fire safety course opens from the skill lists', async ({ page }) => {
  for (const [path, name] of [
    ['/skills', 'An toàn giao thông'],
    ['/skill-category?category=Sức khỏe', 'Sơ cứu vết trầy xước'],
    ['/skill-search', 'Sơ cứu vết trầy xước'],
    ['/suggestions', 'Lắng nghe để hiểu bạn'],
    ['/tasks', 'Kỹ năng giao tiếp nhóm'],
  ]) {
    await page.goto(path);
    const card = page.getByRole('button', { name, exact: true }).filter({ visible: true });
    await expect(card).toBeDisabled();
    await card.click({ force: true });
    await expect(page).not.toHaveURL(/skill-detail/);
  }
});

test('member history opens the skill and small screens keep footer usable', async ({ page }) => {
  await page.goto('/class-members-view');
  await page.getByRole('button', { name: 'Nguyễn Văn An', exact: true }).click();
  // Only the fire safety course opens; the others are shown but cannot be pressed.
  await expect(
    page.getByRole('button', { name: 'Tự sơ cứu vết thương', exact: true }),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Thực hành an toàn khi có cháy', exact: true }).click();
  await expect(page).toHaveURL(/skill-detail/);
  await expect(page.getByRole('button', { name: 'Chỉnh sửa', exact: true })).toHaveCount(0);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/class-create');
  await expect(page.getByRole('button', { name: 'Tạo lớp', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Tạo lớp', exact: true }).click();
  await expect(page.getByText('Vui lòng nhập tên lớp.').filter({ visible: true })).toBeVisible();
});

test('a lesson won early keeps the list locked and counts once its turn comes', async ({
  page,
}) => {
  const win = async (game: number) => {
    await page.goto(game === 1 ? '/game' : `/game-${game}`);
    await page.locator('iframe').waitFor();
    await page
      .frameLocator('iframe')
      .locator('body')
      .evaluate(() =>
        window.parent.postMessage({ type: 'lifelab:game:result', won: true, elapsed: 30 }, '*'),
      );
    await expect
      .poll(() => page.evaluate(() => sessionStorage.getItem('lifelab.rewards.v2') ?? ''))
      .toContain(`"${game}":`);
    await page.goto('/skill-detail');
  };
  const shown = (text: string) => page.getByText(text, { exact: true }).filter({ visible: true });
  await win(3);
  await expect(shown('0/4 bài')).toBeVisible();
  await expect(page.getByRole('button', { name: /Chưa mở khoá$/ })).toHaveCount(3);
  await win(1);
  await expect(shown('1/4 bài')).toBeVisible();
  await win(2);
  await expect(shown('3/4 bài')).toBeVisible();
});
