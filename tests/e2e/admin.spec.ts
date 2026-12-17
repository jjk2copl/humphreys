import { test, expect, type Page } from '@playwright/test';

export async function login(page: Page, email = 'a@test.com', password = 'pw') {
  await page.goto('/admin/login');
  await page.getByLabel('이메일').fill(email);
  await page.getByLabel('비밀번호').fill(password);
  await page.getByRole('button', { name: '로그인' }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

test('admin requires login', async ({ page }) => {
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login/);
});

test('wrong password shows error; right password reaches list; logout', async ({ page }) => {
  await page.goto('/admin/login');
  await page.getByLabel('이메일').fill('a@test.com');
  await page.getByLabel('비밀번호').fill('wrong');
  await page.getByRole('button', { name: '로그인' }).click();
  await expect(page.getByText('이메일 또는 비밀번호가 맞지 않습니다')).toBeVisible();
  await login(page);
  await expect(page.getByRole('row')).toHaveCount(9); // 머리글 + 샘플 8건
  await expect(page.getByText('a@test.com')).toBeVisible();
  await page.getByRole('button', { name: '로그아웃' }).click();
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login/);
});

test('admin pages are noindex', async ({ page }) => {
  await page.goto('/admin/login');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});
