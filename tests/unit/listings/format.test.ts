import { formatKrwKorean, formatPrice, listingTitle } from '@/lib/listings/format';
import { pub } from '../fixtures';

test('formatKrwKorean', () => {
  expect(formatKrwKorean(250_000_000)).toBe('2억 5,000만');
  expect(formatKrwKorean(300_000_000)).toBe('3억');
  expect(formatKrwKorean(5_000_000)).toBe('500만');
  expect(formatKrwKorean(1_250_000)).toBe('125만');
  expect(formatKrwKorean(0)).toBe('0');
});

test('formatPrice', () => {
  const m = pub({ depositKrw: 5_000_000, monthlyRentKrw: 1_200_000 });
  expect(formatPrice(m, 'ko', 1500)).toBe('월세 500만 / 120만');
  expect(formatPrice(m, 'en', 1500)).toBe('≈ $800/mo');
  expect(formatPrice(pub({ monthlyRentUsd: 1650 }), 'en', 1500)).toBe('$1,650/mo');
  expect(formatPrice(m, 'en', null)).toBe('₩1,200,000/mo');
  expect(formatPrice(pub({ dealType: 'jeonse', monthlyRentKrw: null, priceKrw: 250_000_000 }), 'ko', null)).toBe('전세 2억 5,000만');
  expect(formatPrice(pub({ dealType: 'sale', monthlyRentKrw: null, priceKrw: 300_000_000 }), 'en', null)).toBe('For sale ₩300,000,000');
});

test('formatPrice with missing amounts', () => {
  expect(formatPrice(pub({ monthlyRentKrw: null }), 'ko', 1500)).toBe('월세 가격 문의');
  expect(formatPrice(pub({ monthlyRentKrw: null }), 'en', 1500)).toBe('Rent on request');
  expect(formatPrice(pub({ depositKrw: null, monthlyRentKrw: 1_200_000 }), 'ko', 1500)).toBe('월세 120만');
  expect(formatPrice(pub({ dealType: 'jeonse', monthlyRentKrw: null, priceKrw: null }), 'ko', null)).toBe('전세 가격 문의');
  expect(formatPrice(pub({ dealType: 'sale', monthlyRentKrw: null, priceKrw: null }), 'en', null)).toBe('For sale – price on request');
});

test('listingTitle uses the title, else neighborhood + building type, else building type', () => {
  expect(listingTitle(pub(), 'ko')).toBe('안정리 3룸 아파트');
  expect(listingTitle(pub({ titleKo: '  ' }), 'ko')).toBe('안정리 아파트');
  expect(listingTitle(pub({ titleEn: '', buildingType: 'house' }), 'en')).toBe('House in Anjeong-ri');
  expect(listingTitle(pub({ titleEn: '', neighborhoodEn: '', buildingType: 'house' }), 'en')).toBe('House');
  expect(listingTitle(pub({ titleKo: '', neighborhoodKo: '' }), 'ko')).toBe('아파트');
});
