// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ListingCarousel } from '@/components/public/ListingCarousel';

const labels = { prev: '이전 매물', next: '다음 매물' };
const items = (n: number) => Array.from({ length: n }, (_, i) => <a key={i} href={`/ko/listings/${i + 1}`}>매물 {i + 1}</a>);

/** jsdom은 화면 배치를 계산하지 않으므로 줄의 너비와 스크롤 위치를 직접 정한다. */
function fakeTrack({ scrollWidth, clientWidth }: { scrollWidth: number; clientWidth: number }) {
  const scrollBy = vi.fn();
  const scrollTo = vi.fn();
  Object.defineProperty(HTMLElement.prototype, 'scrollWidth', { configurable: true, get: () => scrollWidth });
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => clientWidth });
  HTMLElement.prototype.scrollBy = scrollBy as never;
  HTMLElement.prototype.scrollTo = scrollTo as never;
  return { scrollBy, scrollTo };
}

function reducedMotion(on: boolean) {
  window.matchMedia = ((q: string) => ({ matches: on && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} })) as never;
}

beforeEach(() => {
  vi.useFakeTimers();
  reducedMotion(false);
});
afterEach(() => vi.useRealTimers());

test('shows every listing in one row', () => {
  fakeTrack({ scrollWidth: 900, clientWidth: 900 });
  render(<ListingCarousel labels={labels}>{items(2)}</ListingCarousel>);
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
});

test('no buttons and no sliding when everything fits', () => {
  const { scrollBy, scrollTo } = fakeTrack({ scrollWidth: 900, clientWidth: 900 });
  render(<ListingCarousel labels={labels}>{items(3)}</ListingCarousel>);
  expect(screen.queryByRole('button', { name: '다음 매물' })).toBeNull();
  act(() => vi.advanceTimersByTime(20_000));
  expect(scrollBy).not.toHaveBeenCalled();
  expect(scrollTo).not.toHaveBeenCalled();
});

test('more than fits: next button slides forward, and it also slides by itself', () => {
  const { scrollBy } = fakeTrack({ scrollWidth: 1500, clientWidth: 900 });
  render(<ListingCarousel labels={labels}>{items(5)}</ListingCarousel>);
  fireEvent.click(screen.getByRole('button', { name: '다음 매물' }));
  expect(scrollBy).toHaveBeenCalledTimes(1);
  expect(scrollBy.mock.calls[0][0].left).toBeGreaterThan(0);
  act(() => vi.advanceTimersByTime(4_000));
  expect(scrollBy).toHaveBeenCalledTimes(2);
});

test('at the end it goes back to the first listing', () => {
  const { scrollTo } = fakeTrack({ scrollWidth: 1500, clientWidth: 900 });
  Object.defineProperty(HTMLElement.prototype, 'scrollLeft', { configurable: true, get: () => 600, set() {} });
  render(<ListingCarousel labels={labels}>{items(5)}</ListingCarousel>);
  fireEvent.click(screen.getByRole('button', { name: '다음 매물' }));
  expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ left: 0 }));
  delete (HTMLElement.prototype as { scrollLeft?: number }).scrollLeft;
});

test('pauses while the pointer is over it', () => {
  const { scrollBy } = fakeTrack({ scrollWidth: 1500, clientWidth: 900 });
  render(<ListingCarousel labels={labels}>{items(5)}</ListingCarousel>);
  fireEvent.mouseEnter(screen.getByRole('list').parentElement!);
  act(() => vi.advanceTimersByTime(12_000));
  expect(scrollBy).not.toHaveBeenCalled();
});

test('does not slide by itself when the visitor prefers reduced motion', () => {
  reducedMotion(true);
  const { scrollBy } = fakeTrack({ scrollWidth: 1500, clientWidth: 900 });
  render(<ListingCarousel labels={labels}>{items(5)}</ListingCarousel>);
  act(() => vi.advanceTimersByTime(12_000));
  expect(scrollBy).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: '다음 매물' })).toBeVisible();
});
