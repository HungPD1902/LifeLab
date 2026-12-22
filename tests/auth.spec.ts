import { test, expect } from '@playwright/test';

test('login accepts any account and password', async ({ page }) => {
  for (const [email, password] of [
    ['', ''],
    ['be.an@example.com', 'abc'],
    ['0912345678', 'bat-ky'],
  ]) {
    await page.goto('/login');
    await page.getByLabel('Email', { exact: true }).fill(email);
    await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
    await expect(page).toHaveURL(/\/home$/);
  }
  await expect(page.getByText('Xin chào bạn').filter({ visible: true })).toBeVisible();
  await page.getByRole('button', { name: 'Mở hồ sơ', exact: true }).click();
  await expect(page).toHaveURL(/\/profile$/);
  await page.getByRole('button', { name: 'Đăng xuất', exact: true }).click();
  await expect(
    page.getByText('Đăng xuất?', { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Đăng xuất', exact: true }).last().click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByLabel('Mật khẩu', { exact: true })).toHaveValue('');
});

test('social sign-in placeholders do not sign in', async ({ page }) => {
  await page.goto('/login');
  for (const provider of ['Google', 'Apple']) {
    await page.getByRole('button', { name: `Tiếp tục với ${provider}`, exact: true }).click();
    await expect(page).toHaveURL(/\/login$/);
    await page.getByRole('button', { name: 'Đã hiểu', exact: true }).click();
  }
});

test('registration accepts arbitrary fields and verifies only OTP 123456 for its masked phone', async ({
  page,
}) => {
  await page.goto('/register');
  await page.getByLabel('Họ và tên', { exact: true }).fill('');
  // Figma "Đăng ký": one field takes the email or the phone number.
  await page.getByLabel('Email', { exact: true }).fill('0912 345 678');
  await page.getByLabel('Độ tuổi', { exact: true }).fill('12');
  await page.getByLabel('Mật khẩu', { exact: true }).fill('abc');
  await page.getByLabel('Xác nhận mật khẩu', { exact: true }).fill('khac-mat-khau');
  await page.getByRole('button', { name: 'Đăng ký', exact: true }).click();
  await expect(page).toHaveURL(/\/verify$/);
  await expect(
    page.getByText('******5678', { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await page.screenshot({ path: 'docs/preview/verify.png' });
  for (const code of ['', '12345']) {
    await page.getByLabel('Mã xác thực', { exact: true }).fill(code);
    await expect(page.getByRole('button', { name: 'Xác nhận', exact: true })).toBeDisabled();
  }
  for (const code of ['654321']) {
    await page.getByLabel('Mã xác thực', { exact: true }).fill(code);
    await page.getByRole('button', { name: 'Xác nhận', exact: true }).click();
    await expect(page).toHaveURL(/\/verify$/);
    await expect(
      page.getByText('Mã xác thực không đúng.', { exact: true }).filter({ visible: true }),
    ).toBeVisible();
  }
  await page.getByRole('button', { name: 'Gửi lại mã', exact: true }).click();
  await page.getByLabel('Mã xác thực', { exact: true }).fill('123456');
  await expect(
    page.getByText('Mã xác thực không đúng.', { exact: true }).filter({ visible: true }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Xác nhận', exact: true }).click();
  await expect(page).toHaveURL(/\/signup-success$/);
});

test('blank and short registration phones never block the preview or expose all digits', async ({
  page,
}) => {
  for (const [phone, masked] of [
    ['', '******'],
    ['123', '*23'],
  ]) {
    await page.goto('/register');
    await page.getByLabel('Email', { exact: true }).fill(phone);
    await page.getByRole('button', { name: 'Đăng ký', exact: true }).click();
    await expect(page.getByText(masked, { exact: true }).filter({ visible: true })).toBeVisible();
    await page.getByLabel('Mã xác thực', { exact: true }).fill('123456');
    await page.getByRole('button', { name: 'Xác nhận', exact: true }).click();
    await expect(page).toHaveURL(/\/signup-success$/);
  }
});

test('password reset preview also requires the fixed OTP and returns to login', async ({
  page,
}) => {
  await page.goto('/forgot-password');
  await page.getByLabel('Email hoặc số điện thoại', { exact: true }).fill('reset-demo@example.com');
  await page.getByRole('button', { name: 'Gửi mã xác nhận', exact: true }).click();
  await expect(
    page.getByText('reset-demo@example.com', { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await page.getByLabel('Mã xác thực', { exact: true }).fill('999999');
  await page.getByRole('button', { name: 'Xác nhận', exact: true }).click();
  await expect(page).toHaveURL(/\/verify\?mode=reset/);
  await page.getByLabel('Mã xác thực', { exact: true }).fill('123456');
  await page.getByRole('button', { name: 'Xác nhận', exact: true }).click();
  // The new password is typed twice; the two must match.
  await expect(page).toHaveURL(/\/reset-password$/);
  await page.getByLabel('Mật khẩu mới', { exact: true }).fill('mat-khau-moi');
  await page.getByLabel('Nhập lại mật khẩu mới', { exact: true }).fill('khac');
  await page.getByRole('button', { name: 'Lưu mật khẩu mới', exact: true }).click();
  await expect(page.getByText('Hai mật khẩu chưa giống nhau.', { exact: true })).toBeVisible();
  await page.getByLabel('Nhập lại mật khẩu mới', { exact: true }).fill('mat-khau-moi');
  await page.getByRole('button', { name: 'Lưu mật khẩu mới', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test('a new account opens the new-learner home, even after an earlier account', async ({
  page,
}) => {
  // This session already logged out once and finished a game.
  await page.goto('/login');
  await page.evaluate(() => {
    sessionStorage.setItem('lifelab.returning', '1');
    sessionStorage.setItem('lifelab.played', '1');
    sessionStorage.setItem('lifelab.lessonsDone', '2');
  });
  await page.goto('/register');
  await page.getByRole('textbox', { name: 'Họ và tên', exact: true }).fill('Ngọc Anh');
  await page.getByRole('checkbox').click();
  await page.getByRole('button', { name: 'Đăng ký', exact: true }).click();
  await page.getByLabel('Mã xác thực', { exact: true }).fill('123456');
  await page.getByRole('button', { name: 'Xác nhận', exact: true }).click();
  await page.getByRole('button', { name: 'Bắt đầu học', exact: true }).click();
  await page.getByRole('radio', { name: 'Mascot An toàn', exact: true }).click();
  await page.getByRole('button', { name: 'Lưu', exact: true }).click();
  await expect(page).toHaveURL(/\/home$/);
  const hello = page.getByText('Xin chào bạn', { exact: true }).filter({ visible: true });
  const tasks = page.getByText('Nhiệm vụ', { exact: true }).filter({ visible: true });
  await expect(hello).toBeVisible();
  await expect(tasks).toHaveCount(0);
  await page.reload();
  await expect(hello).toBeVisible();
  // Logging out and in again opens the full home.
  await page.goto('/profile');
  await page.getByRole('button', { name: 'Đăng xuất', exact: true }).click();
  await page.getByRole('button', { name: 'Đăng xuất', exact: true }).last().click();
  await expect(page).toHaveURL(/\/login$/);
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  await expect(tasks).toBeVisible();
});
