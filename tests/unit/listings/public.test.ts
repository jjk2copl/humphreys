import { toPublicListing } from '@/lib/listings/public';
import { makeListing } from '../fixtures';

test('strips editor and rounds coordinates', () => {
  const p = toPublicListing(makeListing({ lat: 36.963456, lng: 127.031789 }));
  expect(p).not.toHaveProperty('updatedBy');
  expect(p.lat).toBe(36.963);
  expect(p.lng).toBe(127.032);
});

test('keeps missing coordinates missing', () => {
  const p = toPublicListing(makeListing({ lat: null, lng: null }));
  expect(p.lat).toBeNull();
  expect(p.lng).toBeNull();
});
