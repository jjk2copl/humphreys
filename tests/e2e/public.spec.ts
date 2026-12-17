import { test, expect } from '@playwright/test';
import { expectNotFound } from './helpers';

// 샘플 데이터(src/lib/data/seed.ts) 기준:
// 1 아파트, 2 빌라, 3 단독(USD), 4 오피스텔(사진 없음), 5 고액 보증금, 6 전세(영어 숨김), 7 매매(영어 숨김), 8 아파트

test('ko has Kakao button, en has WhatsApp', async ({ page }) => {
  await page.goto('/ko/listings');
  await expect(page.getByRole('link', { name: /카카오톡/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /WhatsApp/i })).toHaveCount(0);
  await page.goto('/en/listings');
  await expect(page.getByRole('link', { name: /WhatsApp/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /카카오톡|KakaoTalk/ })).toHaveCount(0);
});

test('language toggle keeps listing path', async ({ page }) => {
  await page.goto('/ko/listings/1');
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/listings\/1$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('New 3BR apartment');
});

test('detail HTML never contains exact address', async ({ request }) => {
  for (const path of ['/ko/listings/1', '/en/listings/1', '/ko/listings']) {
    const html = await (await request.get(path)).text();
    expect(html).not.toContain('정확한 주소');
  }
});

test('en hides listing with showOnEnglish=false (not found)', async ({ page }) => {
  await expectNotFound(page, '/en/listings/6');
  await expect(page.getByText('고덕동')).toHaveCount(0);
  await page.goto('/ko/listings/6');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('고덕동 전세');
});

test('unknown or invalid listing number → not found (ko and en copy)', async ({ page }) => {
  await expectNotFound(page, '/ko/listings/999');
  await expect(page.getByRole('link', { name: '매물 목록으로' })).toHaveAttribute('href', '/ko/listings');
  await expectNotFound(page, '/en/listings/abc');
  await expect(page.getByRole('link', { name: 'Back to listings' })).toHaveAttribute('href', '/en/listings');
});

test('ko list shows all published, en list hides Korean-only', async ({ page }) => {
  await page.goto('/ko/listings');
  await expect(page.getByTestId('listing-card')).toHaveCount(8);
  await page.goto('/en/listings');
  await expect(page.getByTestId('listing-card')).toHaveCount(6);
});

test('OHA rank filter narrows results', async ({ page }) => {
  await page.goto('/en/listings');
  await page.getByLabel('Rank').selectOption('E-4');
  await page.getByLabel('With dependents').check();
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page).toHaveURL(/rank=E-4/);
  await expect(page.getByTestId('listing-card')).toHaveCount(3);
});

test('ko has no OHA filter', async ({ page }) => {
  await page.goto('/ko/listings');
  await expect(page.getByLabel('계급')).toHaveCount(0);
});

test('no results message', async ({ page }) => {
  await page.goto('/ko/listings?rooms=9');
  await expect(page.getByText('조건에 맞는 매물이 없습니다')).toBeVisible();
});

test('noindex meta present when SITE_PUBLIC unset', async ({ page }) => {
  await page.goto('/ko');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});
