import { listingToRow, rowToListing, photoPathFromUrl } from '@/lib/data/supabase-mapping';
import { makeListing } from '../fixtures';

test('listing ↔ row roundtrip keeps every field', () => {
  const l = makeListing({ monthlyRentUsd: 1200, depositKrw: null, rooms: null, lat: null, lng: null, photos: ['https://x/a.jpg'] });
  const row = { ...listingToRow(l), number: l.number, created_at: l.createdAt, updated_at: l.updatedAt, updated_by: l.updatedBy };
  expect(row).toHaveProperty('monthly_rent_usd', 1200);
  expect(row).toHaveProperty('deposit_krw', null);
  expect(row).not.toHaveProperty('exact_address');
  expect(row).not.toHaveProperty('floor');
  expect(rowToListing(row)).toEqual(l);
});

test('numeric columns returned as strings are converted', () => {
  const l = makeListing();
  const row = { ...listingToRow(l), lat: '36.9634', exclusive_area_m2: '84', number: '1', created_at: l.createdAt, updated_at: l.updatedAt, updated_by: 'a' };
  const back = rowToListing(row as unknown as Record<string, unknown>);
  expect(back.lat).toBe(36.9634);
  expect(back.exclusiveAreaM2).toBe(84);
  expect(back.number).toBe(1);
});

test('photoPathFromUrl', () => {
  expect(photoPathFromUrl('https://abc.supabase.co/storage/v1/object/public/listing-photos/x-1.jpg')).toBe('x-1.jpg');
  expect(photoPathFromUrl('/samples/house-1.svg')).toBeNull();
});
