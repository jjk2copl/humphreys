import { test, expect } from '@playwright/test';

test('home: no recent section when nothing is under an hour old; all listings shown below; search goes to listings', async ({ page }) => {
  await page.goto('/ko');
  // 샘플 매물은 2026년 11월 날짜라 '하루 이내'에 들지 않는다.
  await expect(page.getByRole('region', { name: '새로 올라온 매물' })).toHaveCount(0);
  const all = page.getByRole('region', { name: '전체 매물' });
  await expect(all.getByTestId('listing-card')).toHaveCount(8);
  await expect(all.getByTestId('listing-card').first()).toHaveAttribute('href', '/ko/listings/8');
  await expect(page.getByRole('link', { name: '전체 매물 보기' })).toHaveCount(0);
  await page.getByLabel('거래 유형').selectOption('jeonse');
  await page.getByRole('button', { name: '검색' }).click();
  await expect(page).toHaveURL(/\/ko\/listings\?deal=jeonse/);
  await expect(page.getByTestId('listing-card')).toHaveCount(1);
});

test('en home has OHA rank search and English intro', async ({ page }) => {
  await page.goto('/en');
  await expect(page.getByText('Search by your rank')).toBeVisible();
  await page.getByLabel('Rank').selectOption('E-5');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page).toHaveURL(/\/en\/listings\?.*rank=E-5/);
});

test('contact page has tel, mailto and locale messenger links', async ({ page }) => {
  await page.goto('/ko/contact');
  await expect(page.locator('main a[href^="tel:"]')).toHaveAttribute('href', 'tel:010-0000-0000');
  await expect(page.locator('main a[href^="mailto:"]')).toHaveAttribute('href', 'mailto:sample@example.com');
  await expect(page.locator('main a[href^="https://pf.kakao.com"]')).toBeVisible();
  await page.goto('/en/contact');
  await expect(page.locator('main a[href^="https://wa.me/"]')).toBeVisible();
  await expect(page.locator('main a[href*="kakao"]')).toHaveCount(0);
});

test('top menu has no listings or contact links, but both pages still open', async ({ page }) => {
  await page.goto('/ko');
  const header = page.locator('header');
  await expect(header.getByRole('link', { name: '매물 보기' })).toHaveCount(0);
  await expect(header.getByRole('link', { name: '문의하기' })).toHaveCount(0);
  await expect(header.getByRole('link', { name: 'English' })).toBeVisible();
  await page.goto('/en/listings');
  await expect(page.getByTestId('listing-card').first()).toBeVisible();
  await page.goto('/ko/contact');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('문의하기');
});

test('listing card flips to dark green with white text on hover', async ({ page }) => {
  await page.goto('/ko');
  const card = page.getByRole('region', { name: '전체 매물' }).getByTestId('listing-card').first();
  await expect(card).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await card.hover();
  await expect(card).toHaveCSS('background-color', 'rgb(46, 94, 78)');
  await expect(card.locator('p').first()).toHaveCSS('color', 'rgb(255, 255, 255)');
});
