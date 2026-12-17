import { parseListingForm, defaultShowOnEnglish } from '@/lib/listings/validate';
import { validForm } from '../fixtures';

test('valid form parses to ListingInput', () => {
  const r = parseListingForm(validForm());
  expect(r.ok).toBe(true);
  if (!r.ok) return;
  expect(r.value).toMatchObject({ dealType: 'monthly', showOnEnglish: true, rooms: 3, lat: 36.9634, photos: ['/uploads-dev/a.jpg'], monthlyRentUsd: null, priceKrw: null });
});

test('parsed listing has no removed fields', () => {
  const r = parseListingForm(validForm());
  expect(r.ok).toBe(true);
  if (!r.ok) return;
  for (const k of ['supplyAreaM2', 'floor', 'totalFloors', 'direction', 'parkingSpaces', 'approvalDate', 'availableFrom', 'options', 'exactAddress', 'nearestGate', 'minutesToGate']) {
    expect(r.value).not.toHaveProperty(k);
  }
});

test('nothing is required: an almost empty form saves with nulls and empty text', () => {
  const fd = new FormData();
  fd.set('dealType', 'monthly');
  fd.set('status', 'published');
  fd.set('buildingType', 'apartment');
  const r = parseListingForm(fd);
  expect(r.ok).toBe(true);
  if (!r.ok) return;
  expect(r.value).toMatchObject({
    depositKrw: null, monthlyRentKrw: null, monthlyRentUsd: null, priceKrw: null, maintenanceFeeKrw: null,
    exclusiveAreaM2: null, rooms: null, bathrooms: null, lat: null, lng: null,
    neighborhoodKo: '', neighborhoodEn: '', titleKo: '', titleEn: '', descriptionKo: '', descriptionEn: '', photos: [],
  });
});

test('empty English fields are fine even when shown on the English site', () => {
  const r = parseListingForm(validForm({ showOnEnglish: 'on', titleEn: '', descriptionEn: '', neighborhoodEn: '' }));
  expect(r.ok).toBe(true);
});

test('empty sale price is allowed', () => {
  const r = parseListingForm(validForm({ dealType: 'sale', monthlyRentKrw: '', priceKrw: '', showOnEnglish: '' }));
  expect(r.ok && r.value.priceKrw).toBeNull();
});

test('accepts commas and whitespace in numbers', () => {
  const r = parseListingForm(validForm({ depositKrw: ' 5,000,000 ', monthlyRentKrw: '1,200,000' }));
  expect(r.ok && r.value.depositKrw).toBe(5_000_000);
  expect(r.ok && r.value.monthlyRentKrw).toBe(1_200_000);
});

test.each([
  ['depositKrw', '-1'],
  ['depositKrw', 'abc'],
  ['rooms', '1.5'],
  ['exclusiveAreaM2', '-3'],
  ['dealType', 'rent'],
])('rejects %s=%s (typed but invalid)', (k, v) => {
  const r = parseListingForm(validForm({ [k]: v }));
  expect(r.ok).toBe(false);
  expect(!r.ok && r.errors[k as 'rooms']).toBeTruthy();
});

test('latitude and longitude must be given together', () => {
  const r = parseListingForm(validForm({ lng: '' }));
  expect(r.ok).toBe(false);
  expect(!r.ok && r.errors.lng).toBeTruthy();
  expect(parseListingForm(validForm({ lat: '', lng: '' })).ok).toBe(true);
});

test('jeonse clears monthly rent fields', () => {
  const r = parseListingForm(validForm({ dealType: 'jeonse', priceKrw: '200,000,000', showOnEnglish: '' }));
  expect(r.ok && r.value).toMatchObject({ priceKrw: 200_000_000, monthlyRentKrw: null, monthlyRentUsd: null });
});

test('defaultShowOnEnglish', () => {
  expect(defaultShowOnEnglish('monthly')).toBe(true);
  expect(defaultShowOnEnglish('jeonse')).toBe(false);
  expect(defaultShowOnEnglish('sale')).toBe(false);
});

describe('Korean text in fields shown on the English site', () => {
  for (const k of ['titleEn', 'descriptionEn', 'neighborhoodEn']) {
    it(`rejects Hangul in ${k} when shown on English site`, () => {
      const r = parseListingForm(validForm({ [k]: '험프리스 정문' }));
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.errors[k as 'titleEn']).toMatch(/영어로/);
    });
  }

  it('allows Hangul in those fields when hidden from English site', () => {
    const r = parseListingForm(validForm({ showOnEnglish: '', titleEn: '제목' }));
    expect(r.ok).toBe(true);
  });

  it('allows English with numbers and punctuation', () => {
    const r = parseListingForm(validForm({ titleEn: '3BR, 84㎡ – near "Main Gate" (Gate #6)' }));
    expect(r.ok).toBe(true);
  });
});
