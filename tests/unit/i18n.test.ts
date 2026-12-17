import { pickLocale, switchLocalePath, getDictionary, fmt } from '@/lib/i18n';

test('pickLocale', () => {
  expect(pickLocale('ko-KR,ko;q=0.9,en;q=0.8')).toBe('ko');
  expect(pickLocale('en-US,en;q=0.9,ko;q=0.5')).toBe('en');
  expect(pickLocale(null)).toBe('en');
  expect(pickLocale('')).toBe('en');
});

test('switchLocalePath keeps rest of path and query', () => {
  expect(switchLocalePath('/ko/listings/23', 'en')).toBe('/en/listings/23');
  expect(switchLocalePath('/en', 'ko')).toBe('/ko');
  expect(switchLocalePath('/en/listings?rank=E-5', 'ko')).toBe('/ko/listings?rank=E-5');
});

test('ko and en dictionaries have identical key structure', () => {
  const keys = (o: object, p = ''): string[] =>
    Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}`]));
  expect(keys(getDictionary('en')).sort()).toEqual(keys(getDictionary('ko')).sort());
});

test('fmt fills {placeholders}', () => {
  expect(fmt('{gate}까지 약 {n}분', { gate: 'Main Gate', n: 10 })).toBe('Main Gate까지 약 10분');
  expect(fmt('no vars', {})).toBe('no vars');
});
