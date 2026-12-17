import { test, expect } from '@playwright/test';

test('home shows up to 6 latest listings and search goes to listings', async ({ page }) => {
  await page.goto('/ko');
  await expect(page.getByTestId('listing-card')).toHaveCount(6);
  await expect(page.getByTestId('listing-card').first()).toHaveAttribute('href', '/ko/listings/8');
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
