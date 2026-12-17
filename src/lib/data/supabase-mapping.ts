import type { Listing, ListingInput } from '@/lib/listings/types';

export const PHOTO_BUCKET = 'listing-photos';

/** ListingInput 필드 ↔ DB 컬럼 이름 */
const COLUMNS: Record<keyof ListingInput, string> = {
  dealType: 'deal_type', status: 'status', showOnEnglish: 'show_on_english',
  depositKrw: 'deposit_krw', monthlyRentKrw: 'monthly_rent_krw', monthlyRentUsd: 'monthly_rent_usd', priceKrw: 'price_krw',
  maintenanceFeeKrw: 'maintenance_fee_krw', exclusiveAreaM2: 'exclusive_area_m2', supplyAreaM2: 'supply_area_m2',
  rooms: 'rooms', bathrooms: 'bathrooms', floor: 'floor', totalFloors: 'total_floors',
  buildingType: 'building_type', approvalDate: 'approval_date', direction: 'direction', parkingSpaces: 'parking_spaces',
  neighborhoodKo: 'neighborhood_ko', neighborhoodEn: 'neighborhood_en', exactAddress: 'exact_address',
  lat: 'lat', lng: 'lng', nearestGate: 'nearest_gate', minutesToGate: 'minutes_to_gate', availableFrom: 'available_from',
  options: 'options', photos: 'photos',
  titleKo: 'title_ko', titleEn: 'title_en', descriptionKo: 'description_ko', descriptionEn: 'description_en',
};

const NUMERIC = new Set<keyof ListingInput>([
  'depositKrw', 'monthlyRentKrw', 'monthlyRentUsd', 'priceKrw', 'maintenanceFeeKrw', 'exclusiveAreaM2', 'supplyAreaM2',
  'rooms', 'bathrooms', 'floor', 'totalFloors', 'parkingSpaces', 'lat', 'lng', 'minutesToGate',
]);

export function listingToRow(input: ListingInput): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  for (const [k, col] of Object.entries(COLUMNS) as [keyof ListingInput, string][]) row[col] = input[k];
  return row;
}

export function rowToListing(row: Record<string, unknown>): Listing {
  const out: Record<string, unknown> = {};
  for (const [k, col] of Object.entries(COLUMNS) as [keyof ListingInput, string][]) {
    const v = row[col];
    out[k] = NUMERIC.has(k) && v != null ? Number(v) : v;
  }
  return {
    ...(out as unknown as ListingInput),
    options: (row.options as Listing['options']) ?? [],
    photos: (row.photos as string[]) ?? [],
    number: Number(row.number),
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
    updatedBy: String(row.updated_by ?? ''),
  };
}

/** Supabase 공개 URL에서 저장소 안의 파일 경로를 꺼낸다. 다른 URL이면 null. */
export function photoPathFromUrl(url: string): string | null {
  const marker = `/storage/v1/object/public/${PHOTO_BUCKET}/`;
  const i = url.indexOf(marker);
  return i < 0 ? null : decodeURIComponent(url.slice(i + marker.length));
}
