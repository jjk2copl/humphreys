import { toPublicListing } from '@/lib/listings/public';
import { makeListing } from '../fixtures';

test('strips private fields and rounds coordinates', () => {
  const p = toPublicListing(makeListing({ exactAddress: '팽성읍 안정리 123-4 101호', lat: 36.963456, lng: 127.031789 }));
  expect(p).not.toHaveProperty('exactAddress');
  expect(p).not.toHaveProperty('updatedBy');
  expect(p.lat).toBe(36.963);
  expect(p.lng).toBe(127.032);
  expect(JSON.stringify(p)).not.toContain('123-4');
});
