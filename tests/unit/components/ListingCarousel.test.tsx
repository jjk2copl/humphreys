// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ListingCarousel, SLIDE_EVERY_MS, SLIDE_MS } from '@/components/public/ListingCarousel';

const labels = { prev: '이전 매물', next: '다음 매물' };
const items = (n: number) => Array.from({ length: n }, (_, i) => <a key={i} href={`/ko/listings/${i + 1}`}>매물 {i + 1}</a>);
/** 지금 줄에 놓인 순서(맨 앞이 화면 왼쪽 첫 칸). */
const order = () => screen.getAllByRole('listitem').map((li) => li.textContent);

/** jsdom은 화면 배치를 계산하지 않으므로 줄의 너비를 직접 정한다. */
function fakeWidths({ scrollWidth, clientWidth }: { scrollWidth: number; clientWidth: number }) {
  Object.defineProperty(HTMLElement.prototype, 'scrollWidth', { configurable: true, get: () => scrollWidth });
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => clientWidth });
}
const overflowing = () => fakeWidths({ scrollWidth: 1500, clientWidth: 900 });

function reducedMotion(on: boolean) {
  window.matchMedia = ((q: string) => ({ matches: on && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} })) as never;
}
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

beforeEach(() => {
  vi.useFakeTimers();
  reducedMotion(false);
});
afterEach(() => vi.useRealTimers());

test('no buttons and no movement when everything fits', () => {
  fakeWidths({ scrollWidth: 900, clientWidth: 900 });
  render(<ListingCarousel labels={labels}>{items(3)}</ListingCarousel>);
  expect(screen.queryByRole('button', { name: '다음 매물' })).toBeNull();
  wait(20_000);
  expect(order()).toEqual(['매물 1', '매물 2', '매물 3']);
});

test('flows one way: after the last card the first comes around again, never sliding back', () => {
  overflowing();
  render(<ListingCarousel labels={labels}>{items(4)}</ListingCarousel>);
  wait(SLIDE_EVERY_MS + SLIDE_MS);
  expect(order()).toEqual(['매물 2', '매물 3', '매물 4', '매물 1']);
  wait(3 * (SLIDE_EVERY_MS + SLIDE_MS));
  expect(order()).toEqual(['매물 1', '매물 2', '매물 3', '매물 4']);
  wait(SLIDE_EVERY_MS + SLIDE_MS);
  expect(order()).toEqual(['매물 2', '매물 3', '매물 4', '매물 1']);
});

test('buttons move one card forward or back, wrapping around', () => {
  overflowing();
  render(<ListingCarousel labels={labels}>{items(5)}</ListingCarousel>);
  fireEvent.click(screen.getByRole('button', { name: '이전 매물' }));
  wait(SLIDE_MS);
  expect(order()[0]).toBe('매물 5');
  fireEvent.click(screen.getByRole('button', { name: '다음 매물' }));
  wait(SLIDE_MS);
  expect(order()[0]).toBe('매물 1');
});

test('swiping left on a phone goes to the next card', () => {
  overflowing();
  render(<ListingCarousel labels={labels}>{items(5)}</ListingCarousel>);
  const area = screen.getByRole('list').parentElement!;
  fireEvent.touchStart(area, { touches: [{ clientX: 300 }] });
  fireEvent.touchEnd(area, { changedTouches: [{ clientX: 200 }] });
  wait(SLIDE_MS);
  expect(order()[0]).toBe('매물 2');
});

test('pauses while the pointer is over it', () => {
  overflowing();
  render(<ListingCarousel labels={labels}>{items(5)}</ListingCarousel>);
  fireEvent.mouseEnter(screen.getByRole('list').parentElement!);
  wait(3 * SLIDE_EVERY_MS);
  expect(order()[0]).toBe('매물 1');
});

test('reduced motion: no automatic movement, buttons still work', () => {
  reducedMotion(true);
  overflowing();
  render(<ListingCarousel labels={labels}>{items(5)}</ListingCarousel>);
  wait(3 * SLIDE_EVERY_MS);
  expect(order()[0]).toBe('매물 1');
  fireEvent.click(screen.getByRole('button', { name: '다음 매물' }));
  wait(SLIDE_MS);
  expect(order()[0]).toBe('매물 2');
});
