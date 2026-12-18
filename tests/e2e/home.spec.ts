import { test, expect } from '@playwright/test';

// 첫 화면이 곧 매물 목록이다(검색, 전체 목록, 지도). 별도 '매물 보기', '문의하기' 페이지는 없다.

test('home lists every published listing and search stays on home', async ({ page }) => {
  await page.goto('/ko');
  await expect(page.getByTestId('listing-card')).toHaveCount(8);
  await expect(page.getByTestId('listing-card').first()).toHaveAttribute('href', '/ko/listings/8');
  await page.getByLabel('거래 유형').selectOption('jeonse');
  await page.getByRole('button', { name: '검색' }).click();
  await expect(page).toHaveURL(/\/ko\?.*deal=jeonse/);
  await expect(page.getByTestId('listing-card')).toHaveCount(1);
});

test('en home has OHA rank search and English intro', async ({ page }) => {
  await page.goto('/en');
  await expect(page.getByText('Search by your rank')).toBeVisible();
  await page.getByLabel('Rank').selectOption('E-5');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page).toHaveURL(/\/en\?.*rank=E-5/);
});

test('header has no listings or contact menu', async ({ page }) => {
  await page.goto('/ko');
  await expect(page.locator('header').getByRole('link', { name: '매물 보기' })).toHaveCount(0);
  await expect(page.locator('header').getByRole('link', { name: '문의하기' })).toHaveCount(0);
});

test('old listings and contact addresses go to home, keeping search', async ({ page }) => {
  await page.goto('/ko/listings?deal=jeonse');
  await expect(page).toHaveURL(/\/ko\?deal=jeonse$/);
  await expect(page.getByTestId('listing-card')).toHaveCount(1);
  await page.goto('/en/contact');
  await expect(page).toHaveURL(/\/en$/);
});

test('footer phone and email are tappable', async ({ page }) => {
  await page.goto('/ko');
  await expect(page.locator('footer a[href^="tel:"]')).toHaveAttribute('href', 'tel:010-0000-0000');
  await expect(page.locator('footer a[href^="mailto:"]')).toHaveAttribute('href', 'mailto:sample@example.com');
});
