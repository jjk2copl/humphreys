import { expect, type Page } from '@playwright/test';

/**
 * "찾을 수 없음" 화면인지 확인한다.
 * cacheComponents에서는 화면 틀을 먼저 보내므로 운영 모드의 HTTP 상태는 200이다(개발 모드는 404).
 * 그래서 상태 코드 대신 화면 문구와 noindex를 확인한다.
 */
export async function expectNotFound(page: Page, path: string) {
  await page.goto(path);
  await expect(page.getByRole('heading', { name: /페이지를 찾을 수 없습니다|Page not found/ })).toBeVisible();
  await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
}
