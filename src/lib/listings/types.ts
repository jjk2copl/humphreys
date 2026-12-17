export const DEAL_TYPES = ['monthly', 'jeonse', 'sale'] as const;
export type DealType = (typeof DEAL_TYPES)[number];
export const LISTING_STATUSES = ['published', 'hidden', 'completed'] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];
export const BUILDING_TYPES = ['apartment', 'villa', 'officetel', 'house', 'townhouse'] as const;
export type BuildingType = (typeof BUILDING_TYPES)[number];
export const DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
export type Direction = (typeof DIRECTIONS)[number];
export const OPTION_KEYS = ['furnished', 'parking', 'pets', 'elevator', 'aircon', 'washer'] as const;
export type OptionKey = (typeof OPTION_KEYS)[number];

export interface ListingInput {
  dealType: DealType;
  status: ListingStatus;
  showOnEnglish: boolean;
  depositKrw: number;
  monthlyRentKrw: number | null;
  monthlyRentUsd: number | null;
  priceKrw: number | null;
  maintenanceFeeKrw: number;
  exclusiveAreaM2: number;
  supplyAreaM2: number | null;
  rooms: number;
  bathrooms: number;
  floor: number;
  totalFloors: number;
  buildingType: BuildingType;
  /** 사용승인일 YYYY-MM-DD */
  approvalDate: string;
  direction: Direction;
  parkingSpaces: number;
  neighborhoodKo: string;
  neighborhoodEn: string;
  /** 관리자 전용. 공개 페이지에 절대 노출하지 않는다. */
  exactAddress: string;
  lat: number;
  lng: number;
  nearestGate: string;
  minutesToGate: number;
  /** YYYY-MM-DD, '' = 즉시 입주 */
  availableFrom: string;
  options: OptionKey[];
  photos: string[];
  titleKo: string;
  titleEn: string;
  descriptionKo: string;
  descriptionEn: string;
}

export interface Listing extends ListingInput {
  number: number;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

export type PublicListing = Omit<Listing, 'exactAddress' | 'updatedBy'>;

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
