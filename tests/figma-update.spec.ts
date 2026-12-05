import { expect, test } from '@playwright/test';

test('notification read filter and task preview follow the new flow', async ({ page }) => {
  await page.goto('/notifications');
  await expect(page.getByText('3 thông báo chưa đọc')).toBeVisible();
  await page.getByRole('button', { name: 'Đã đọc', exact: true }).click();
  await expect(page.getByText('Bạn có nhiệm vụ mới')).toHaveCount(0);
  await page.getByRole('button', { name: 'Tất cả', exact: true }).click();
  await page.getByText('Bạn có nhiệm vụ mới').filter({ visible: true }).last().click();
  await page.getByRole('button', { name: 'Quay lại thông báo', exact: true }).click();
  await expect(page.getByText('2 thông báo chưa đọc')).toBeVisible();
  await page.getByRole('button', { name: 'Đã đọc', exact: true }).click();
  await page.getByText('Bạn có nhiệm vụ mới').filter({ visible: true }).last().click();
  await page.getByRole('button', { name: 'Xem nhiệm vụ', exact: true }).click();
  await expect(page).toHaveURL(/class-task-member\?task=0/);
});

test('the class keypad enters a code and sends a demo request', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/class-code');
  for (const digit of '123457') {
    await page.getByRole('button', { name: digit, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Xóa', exact: true }).click();
  await page.getByRole('button', { name: '6', exact: true }).click();
  await page.getByRole('button', { name: 'Tìm lớp', exact: true }).click();
  await expect(page.getByText('Mã lớp: 123456').filter({ visible: true })).toBeVisible();
  await page.getByRole('button', { name: 'Gửi yêu cầu tham gia', exact: true }).click();
  await expect(page.getByText('Gửi yêu cầu thành công').filter({ visible: true })).toBeVisible();
});

test('class settings save the edited name and discard dismissed edits', async ({ page }) => {
  await page.goto('/class-settings');
  const nameRow = page.getByRole('button', { name: 'Tên lớp', exact: true });
  const input = page.getByRole('textbox', { name: 'Tên lớp', exact: true });
  await nameRow.click();
  await input.fill('Lớp Kỹ năng mới');
  await page.getByRole('button', { name: 'Lưu thay đổi', exact: true }).click();
  await expect(page.getByText('Lớp Kỹ năng mới', { exact: true })).toBeVisible();
  await nameRow.click();
  await input.fill('Tên chưa lưu');
  await page.getByLabel('Đóng hộp thoại', { exact: true }).click({ position: { x: 5, y: 5 } });
  await expect(page.getByText('Lớp Kỹ năng mới', { exact: true })).toBeVisible();
  await nameRow.click();
  await expect(input).toHaveValue('Lớp Kỹ năng mới');
});
