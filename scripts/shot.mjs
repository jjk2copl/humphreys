// 개발용: 주어진 경로들의 스크린샷을 찍는다. 사용법: node scripts/shot.mjs <baseURL> <outDir> <path...>
import { chromium } from '@playwright/test';
const [base, out, ...paths] = process.argv.slice(2);
const browser = await chromium.launch();
for (const [w, h, tag] of [[1280, 900, 'desk'], [390, 844, 'mob']]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  for (const p of paths) {
    await page.goto(base + p, { waitUntil: 'networkidle' });
    await page.screenshot({ path: `${out}/${tag}${p.replace(/[/?=&]/g, '_')}.png`, fullPage: tag === 'desk' });
  }
  await page.close();
}
await browser.close();
