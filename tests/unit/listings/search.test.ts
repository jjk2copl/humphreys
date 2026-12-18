import { parseCriteria, filterListings, neighborhoodsOf, recentListings } from '@/lib/listings/search';
import { makeSettings, pub } from '../fixtures';

const s = makeSettings({ krwPerUsd: 1500, ohaTable: [{ rank: 'E-5', withDependentsUsd: 1200, withoutDependentsUsd: 1000 }] });
const nums = (ls: { number: number }[]) => ls.map((l) => l.number);

test('parseCriteria ignores junk and unknown ranks', () => {
  expect(parseCriteria({ deal: 'monthly', min: 'abc', rooms: '2', rank: 'X-99', family: '1' }, s)).toEqual({ dealType: 'monthly', minRooms: 2, withDependents: true });
  expect(parseCriteria({ deal: 'bogus', rank: 'E-5' }, s)).toEqual({ rank: 'E-5', withDependents: false });
  expect(parseCriteria({ min: '1,000,000', max: '2000000', gate: '15', area: ' 안정리 ' }, s)).toEqual({ minPrice: 1_000_000, maxPrice: 2_000_000, neighborhood: '안정리', withDependents: false });
  expect(parseCriteria({ deal: ['monthly', 'sale'], rooms: '-1' }, s)).toEqual({ dealType: 'monthly', withDependents: false });
});

test('only published listings; en excludes showOnEnglish=false', () => {
  const ls = [pub({ number: 1 }), pub({ number: 2, status: 'hidden' }), pub({ number: 3, status: 'completed' }), pub({ number: 4, showOnEnglish: false })];
  expect(nums(filterListings(ls, { withDependents: false }, 'ko', s))).toEqual([4, 1]);
  expect(nums(filterListings(ls, { withDependents: false }, 'en', s))).toEqual([1]);
});

test('sorted newest first by createdAt', () => {
  const ls = [pub({ number: 1, createdAt: '2026-03-01T00:00:00Z' }), pub({ number: 2, createdAt: '2026-01-01T00:00:00Z' })];
  expect(nums(filterListings(ls, { withDependents: false }, 'ko', s))).toEqual([1, 2]);
});

test('rank filter applies OHA eligibility', () => {
  const ls = [pub({ number: 1, monthlyRentKrw: 1_500_000 }), pub({ number: 2, monthlyRentKrw: 3_000_000 })];
  expect(nums(filterListings(ls, { rank: 'E-5', withDependents: true }, 'en', s))).toEqual([1]);
});

test('deal type, neighborhood, rooms, price', () => {
  const ls = [
    pub({ number: 1, rooms: 1, monthlyRentKrw: 800_000, neighborhoodKo: '안정리', neighborhoodEn: 'Anjeong-ri' }),
    pub({ number: 2, rooms: 3, monthlyRentKrw: 2_000_000, neighborhoodKo: '송화리', neighborhoodEn: 'Songhwa-ri' }),
    pub({ number: 3, dealType: 'jeonse', monthlyRentKrw: null, priceKrw: 150_000_000, rooms: 2 }),
  ];
  const f = (c: object, locale: 'ko' | 'en' = 'ko') => nums(filterListings(ls, { withDependents: false, ...c }, locale, s));
  expect(f({ dealType: 'jeonse' })).toEqual([3]);
  expect(f({ neighborhood: 'Songhwa-ri' }, 'en')).toEqual([2]);
  expect(f({ neighborhood: '송화리' })).toEqual([2]);
  expect(f({ minRooms: 2 })).toEqual([3, 2]);
  expect(f({ maxPrice: 1_000_000 })).toEqual([1]);
  expect(f({ minPrice: 100_000_000 })).toEqual([3]);
});

test('neighborhoodsOf returns unique sorted names in locale', () => {
  const ls = [pub({ neighborhoodKo: '안정리', neighborhoodEn: 'Anjeong-ri' }), pub({ neighborhoodKo: '안정리', neighborhoodEn: 'Anjeong-ri' }), pub({ neighborhoodKo: '고덕동', neighborhoodEn: 'Godeok-dong' })];
  expect(neighborhoodsOf(ls, 'en')).toEqual(['Anjeong-ri', 'Godeok-dong']);
  expect(neighborhoodsOf(ls, 'ko')).toEqual(['고덕동', '안정리']);
});

test('listings with an unknown value are left out only when that filter is used', () => {
  const ls = [pub({ number: 1 }), pub({ number: 2, rooms: null, monthlyRentKrw: null })];
  const f = (c: object) => nums(filterListings(ls, { withDependents: false, ...c }, 'ko', s));
  expect(f({})).toEqual([2, 1]);
  expect(f({ minRooms: 1 })).toEqual([1]);
  expect(f({ maxPrice: 5_000_000 })).toEqual([1]);
  expect(f({ minPrice: 0 })).toEqual([1]);
});

test('recentListings keeps only listings created within the last day', () => {
  const now = new Date('2026-12-18T12:00:00Z');
  const ls = [
    pub({ number: 1, createdAt: '2026-12-18T11:59:00Z' }), // 1분 전
    pub({ number: 2, createdAt: '2026-12-17T12:00:00Z' }), // 딱 하루 전: 포함
    pub({ number: 3, createdAt: '2026-12-17T11:59:59Z' }), // 하루 1초 전: 제외
    pub({ number: 4, createdAt: '2026-12-18T12:00:30Z' }), // 서버 시계 차이로 살짝 미래: 포함
    pub({ number: 5, createdAt: '2026-12-17T20:00:00Z' }), // 16시간 전: 포함
  ];
  expect(nums(recentListings(ls, now))).toEqual([1, 2, 4, 5]);
});
