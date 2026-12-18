import { test, expect, type Page } from '@playwright/test';
import { expectNotFound } from './helpers';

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

test('logged-out request to admin pages leaks no admin data in the response body', async ({ request }) => {
  for (const path of ['/admin', '/admin/listings/1', '/admin/listings/3', '/admin/settings']) {
    const res = await request.get(path, { maxRedirects: 0 });
    const body = await res.text();
    expect(body, path).not.toContain('마지막 수정');
    expect(body, path).not.toContain('updatedBy');
    expect(body, path).not.toContain('krwPerUsd');
  }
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

// 아래 테스트는 순서대로 실행된다. 새로 만든 매물은 마지막에 숨김 처리해서 다른 테스트의 공개 목록에 영향을 주지 않는다.
test.describe.serial('listing editor', () => {
  let created = 0;

  test('create listing: Korean → auto translate → edit English → photo → save → visible on /en', async ({ page }) => {
    await login(page);
    await page.getByRole('link', { name: '새 매물 등록' }).click();
    await page.getByLabel('보증금(원)').fill('1,000,000');
    await page.getByLabel('월세(원)', { exact: true }).fill('1,500,000');
    await page.getByLabel('관리비(원)').fill('100000');
    await page.getByLabel('전용 면적(㎡)').fill('59');
    await page.getByLabel('방 개수').fill('2');
    await page.getByLabel('욕실 개수').fill('1');
    await page.getByLabel('위도').fill('36.9655');
    await page.getByLabel('경도').fill('127.0525');
    await page.getByLabel('동네(한국어)').fill('안정리');
    await page.getByLabel('제목(한국어)').fill('E2E 테스트 매물');
    await page.getByLabel('비고(한국어)').fill('테스트 비고입니다.');
    await page.getByRole('button', { name: '영어 자동 번역' }).click();
    await expect(page.getByLabel('제목(영어)')).toHaveValue('[EN] E2E 테스트 매물');
    await expect(page.getByLabel('동네(영어)')).toHaveValue('[EN] 안정리');
    await page.getByLabel('제목(영어)').fill('E2E test home');
    // 가짜 번역은 한글 원문을 남기므로, 영어 사이트에 나가는 칸은 영어로 고친다(한글이 남으면 저장 거부).
    await page.getByLabel('동네(영어)').fill('Anjeong-ri');
    await page.getByLabel('비고(영어)').fill('Test notes.');
    await page.getByLabel('사진 추가').setInputFiles('tests/e2e/fixtures/house.jpg');
    await expect(page.getByRole('img', { name: '사진 1' })).toBeVisible();
    await page.getByRole('button', { name: '저장' }).click();
    await expect(page).toHaveURL(/\/admin$/);
    const row = page.getByRole('row', { name: /E2E 테스트 매물/ });
    await expect(row).toContainText('a@test.com');
    created = Number((await row.getByRole('cell').first().innerText()).replace('#', ''));
    expect(created).toBeGreaterThan(8);
    // 방금 올린 매물은 첫 화면 '새로 올라온 매물'과 '전체 매물' 양쪽에 나온다. 한 건이라 넘김 버튼은 없다.
    await page.goto('/ko');
    const recent = page.getByRole('region', { name: '새로 올라온 매물' });
    await expect(recent.getByTestId('listing-card')).toHaveCount(1);
    await expect(recent.getByRole('heading', { level: 2 })).toHaveText(/^새로 올라온 매물\s*1$/);
    await expect(recent.getByTestId('listing-card')).toContainText('E2E 테스트 매물');
    await expect(recent.getByRole('button', { name: '다음 매물' })).toHaveCount(0);
    await expect(page.getByRole('region', { name: '전체 매물' }).getByText('E2E 테스트 매물')).toBeVisible();
    await page.goto(`/en/listings/${created}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('E2E test home');
    await expect(page.getByText('Test notes.')).toBeVisible();
  });

  test('second admin edits and becomes last editor', async ({ page }) => {
    await login(page, 'b@test.com');
    await page.goto(`/admin/listings/${created}`);
    await expect(page.getByLabel('제목(영어)')).toHaveValue('E2E test home');
    await expect(page.getByRole('img', { name: '사진 1' })).toBeVisible();
    await page.getByLabel('제목(한국어)').fill('E2E 테스트 매물 (수정)');
    await page.getByRole('button', { name: '저장' }).click();
    await expect(page.getByRole('row', { name: /E2E 테스트 매물 \(수정\)/ })).toContainText('b@test.com');
  });

  test('status hidden removes from public list and detail is not found', async ({ page }) => {
    await login(page);
    await page.goto(`/admin/listings/${created}`);
    await page.getByLabel('상태').selectOption('hidden');
    await page.getByRole('button', { name: '저장' }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await expectNotFound(page, `/ko/listings/${created}`);
    await expect(page.getByText('E2E 테스트 매물')).toHaveCount(0);
    await page.goto('/ko/listings');
    await expect(page.getByText('E2E 테스트 매물')).toHaveCount(0);
  });
});

test('an empty listing saves: automatic title, price on request, no map', async ({ page }) => {
  await login(page);
  await page.goto('/admin/listings/new');
  // 목록 개수를 세는 다른 테스트에 영향을 주지 않도록 '거래 완료'로 저장한다(상세는 보이고 목록에는 안 나온다).
  await page.getByLabel('상태').selectOption('completed');
  await page.getByLabel('영어 사이트에 표시').uncheck();
  await page.getByRole('button', { name: '저장' }).click();
  await expect(page).toHaveURL(/\/admin$/);
  const row = page.getByRole('row', { name: /거래 완료/ }).first();
  const n = Number((await row.getByRole('cell').first().innerText()).replace('#', ''));
  await page.goto(`/ko/listings/${n}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('아파트');
  await expect(page.getByText('월세 가격 문의')).toBeVisible();
  await expect(page.getByText('지도에는 대략적인 위치만 표시됩니다.')).toHaveCount(0);
});

test('validation errors keep input', async ({ page }) => {
  await login(page);
  await page.goto('/admin/listings/new');
  await page.getByLabel('제목(한국어)').fill('남아 있어야 하는 제목');
  await page.getByLabel('보증금(원)').fill('abc');
  await page.getByRole('button', { name: '저장' }).click();
  await expect(page.getByText('숫자를 입력하세요').first()).toBeVisible();
  await expect(page.getByLabel('제목(한국어)')).toHaveValue('남아 있어야 하는 제목');
  await expect(page.getByLabel('보증금(원)')).toHaveValue('abc');
});

test('new listing: deal type sets English default until touched', async ({ page }) => {
  await login(page);
  await page.goto('/admin/listings/new');
  const en = page.getByLabel('영어 사이트에 표시');
  await expect(en).toBeChecked();
  await page.getByLabel('거래 유형').selectOption('jeonse');
  await expect(en).not.toBeChecked();
  await expect(page.getByLabel('전세금/매매가(원)')).toBeVisible();
  await en.check();
  await page.getByLabel('거래 유형').selectOption('sale');
  await expect(en).toBeChecked();
});

test('editing unknown listing is not found', async ({ page }) => {
  await login(page);
  await expectNotFound(page, '/admin/listings/999');
});

test('changing OHA table changes /en rank options', async ({ page }) => {
  await login(page);
  await page.getByRole('link', { name: '설정' }).click();
  await page.getByLabel('E-9 가족 동반 (USD)').fill('2,500');
  await page.getByRole('button', { name: '설정 저장' }).click();
  await expect(page.getByText('저장했습니다')).toBeVisible();
  await page.goto('/en/listings');
  await expect(page.getByLabel('Rank').locator('option', { hasText: 'E-9' })).toHaveCount(1);
});

test('changing office info updates footer', async ({ page }) => {
  await login(page);
  await page.goto('/admin/settings');
  const name = page.getByLabel('중개사무소 이름');
  const original = await name.inputValue();
  await name.fill('바뀐 공인중개사사무소');
  await page.getByRole('button', { name: '설정 저장' }).click();
  await expect(page.getByText('저장했습니다')).toBeVisible();
  await page.goto('/ko');
  await expect(page.getByRole('contentinfo')).toContainText('바뀐 공인중개사사무소');
  await page.goto('/admin/settings');
  await page.getByLabel('중개사무소 이름').fill(original);
  await page.getByRole('button', { name: '설정 저장' }).click();
  await expect(page.getByText('저장했습니다')).toBeVisible();
});

test('invalid settings show field error and keep input', async ({ page }) => {
  await login(page);
  await page.goto('/admin/settings');
  await page.getByLabel('카카오톡 채널 채팅 링크').fill('pf.kakao.com/x');
  await page.getByRole('button', { name: '설정 저장' }).click();
  await expect(page.getByText('https://로 시작하는 링크를 입력하세요')).toBeVisible();
  await expect(page.getByLabel('카카오톡 채널 채팅 링크')).toHaveValue('pf.kakao.com/x');
});
