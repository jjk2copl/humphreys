export const DEAL_TYPES = ['monthly', 'jeonse', 'sale'] as const;
export type DealType = (typeof DEAL_TYPES)[number];
export const LISTING_STATUSES = ['published', 'hidden', 'completed'] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];
export const BUILDING_TYPES = ['apartment', 'villa', 'officetel', 'house', 'townhouse'] as const;
export type BuildingType = (typeof BUILDING_TYPES)[number];

/** 매물 입력. 필수 항목은 없다: 비운 숫자는 null, 비운 글은 ''. */
export interface ListingInput {
  dealType: DealType;
  status: ListingStatus;
  showOnEnglish: boolean;
  depositKrw: number | null;
  monthlyRentKrw: number | null;
  monthlyRentUsd: number | null;
  priceKrw: number | null;
  maintenanceFeeKrw: number | null;
  exclusiveAreaM2: number | null;
  rooms: number | null;
  bathrooms: number | null;
  buildingType: BuildingType;
  neighborhoodKo: string;
  neighborhoodEn: string;
  /** 지도에서 찍은 위치. 둘 다 있거나 둘 다 null. */
  lat: number | null;
  lng: number | null;
  photos: string[];
  titleKo: string;
  titleEn: string;
  /** 비고 */
  descriptionKo: string;
  descriptionEn: string;
}

export interface Listing extends ListingInput {
  number: number;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

export type PublicListing = Omit<Listing, 'updatedBy'>;

export interface OhaRow {
  rank: string;
  withDependentsUsd: number;
  withoutDependentsUsd: number;
}

export interface SiteSettings {
  officeName: string;
  officeAddress: string;
  registrationNumber: string;
  brokerName: string;
  phone: string;
  email: string;
  kakaoChannelUrl: string;
  /** 국가번호 포함 숫자만, 예: 821012345678 */
  whatsappNumber: string;
  krwPerUsd: number | null;
  ohaMaxDepositKrw: number;
  ohaTable: OhaRow[];
}

export const OHA_RANKS = [
  'E-1', 'E-2', 'E-3', 'E-4', 'E-5', 'E-6', 'E-7', 'E-8', 'E-9',
  'W-1', 'W-2', 'W-3', 'W-4', 'W-5',
  'O-1', 'O-2', 'O-3', 'O-4', 'O-5', 'O-6', 'O-7',
] as const;
