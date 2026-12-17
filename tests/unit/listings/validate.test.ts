import { parseListingForm, defaultShowOnEnglish } from '@/lib/listings/validate';
import { validForm } from '../fixtures';

test('valid form parses to ListingInput', () => {
  const r = parseListingForm(validForm());
  expect(r.ok).toBe(true);
  if (!r.ok) return;
  expect(r.value).toMatchObject({ dealType: 'monthly', showOnEnglish: true, rooms: 3, lat: 36.9634, options: ['parking', 'pets'], photos: ['/uploads-dev/a.jpg'], monthlyRentUsd: null, priceKrw: null, availableFrom: '' });
});

test('accepts commas and whitespace in numbers', () => {
  const r = parseListingForm(validForm({ depositKrw: ' 5,000,000 ', monthlyRentKrw: '1,200,000' }));
  expect(r.ok && r.value.depositKrw).toBe(5_000_000);
  expect(r.ok && r.value.monthlyRentKrw).toBe(1_200_000);
});

test.each([
  ['depositKrw', '-1'],
  ['depositKrw', 'abc'],
  ['exclusiveAreaM2', ''],
  ['rooms', '1.5'],
  ['approvalDate', '2018/05/01'],
  ['titleKo', '   '],
  ['dealType', 'rent'],
  ['lat', ''],
])('rejects %s=%s', (k, v) => {
  const r = parseListingForm(validForm({ [k]: v }));
  expect(r.ok).toBe(false);
  expect(!r.ok && r.errors[k as 'rooms']).toBeTruthy();
});

test('rejects unknown option keys', () => {
  const fd = validForm();
  fd.append('options', 'pool');
  expect(parseListingForm(fd).ok).toBe(false);
});

test('monthly requires monthlyRentKrw; jeonse/sale require priceKrw', () => {
  expect(parseListingForm(validForm({ monthlyRentKrw: '' })).ok).toBe(false);
  expect(parseListingForm(validForm({ dealType: 'sale', monthlyRentKrw: '', priceKrw: '' })).ok).toBe(false);
});

test('jeonse clears monthly rent fields', () => {
  const r = parseListingForm(validForm({ dealType: 'jeonse', priceKrw: '200,000,000', showOnEnglish: '' }));
  expect(r.ok && r.value).toMatchObject({ priceKrw: 200_000_000, monthlyRentKrw: null, monthlyRentUsd: null });
});

test('showOnEnglish requires English fields', () => {
  const r = parseListingForm(validForm({ showOnEnglish: 'on', titleEn: '  ' }));
  expect(!r.ok && r.errors.titleEn).toBeTruthy();
  expect(parseListingForm(validForm({ showOnEnglish: '', titleEn: '' })).ok).toBe(true);
});

test('defaultShowOnEnglish', () => {
  expect(defaultShowOnEnglish('monthly')).toBe(true);
  expect(defaultShowOnEnglish('jeonse')).toBe(false);
  expect(defaultShowOnEnglish('sale')).toBe(false);
});

describe('Korean text in fields shown on the English site', () => {
  for (const k of ['nearestGate', 'titleEn', 'descriptionEn', 'neighborhoodEn']) {
    it(`rejects Hangul in ${k} when shown on English site`, () => {
      const r = parseListingForm(validForm({ [k]: '험프리스 정문' }));
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.errors[k as 'nearestGate']).toMatch(/영어로/);
    });
  }

  it('allows Hangul in those fields when hidden from English site', () => {
    const r = parseListingForm(validForm({ showOnEnglish: '', nearestGate: '정문', titleEn: '제목' }));
    expect(r.ok).toBe(true);
  });

  it('allows English with numbers and punctuation', () => {
    const r = parseListingForm(validForm({ nearestGate: 'CPX Gate (Gate #6)', titleEn: '3BR, 84㎡ – near "Main Gate"' }));
    expect(r.ok).toBe(true);
  });
});
