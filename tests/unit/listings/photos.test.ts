import { checkPhoto, PHOTO_LIMITS } from '@/lib/listings/photos';

test('accepts jpeg/png/webp up to 10MB', () => {
  for (const type of ['image/jpeg', 'image/png', 'image/webp']) expect(checkPhoto({ type, size: 10 * 1024 * 1024 })).toBeNull();
});
test('rejects other types and oversize', () => {
  expect(checkPhoto({ type: 'image/gif', size: 100 })).toMatch(/JPG, PNG, WEBP/);
  expect(checkPhoto({ type: 'image/jpeg', size: 10 * 1024 * 1024 + 1 })).toMatch(/10MB/);
  expect(checkPhoto({ type: 'image/jpeg', size: 0 })).toBeTruthy();
});
test('max 15 photos', () => expect(PHOTO_LIMITS.maxCount).toBe(15));
