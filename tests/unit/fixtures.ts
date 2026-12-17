import type { Listing, SiteSettings } from '@/lib/listings/types';
import { toPublicListing } from '@/lib/listings/public';

export function makeListing(overrides: Partial<Listing> = {}): Listing {
  const number = overrides.number ?? 1;
  const created = new Date(Date.UTC(2026, 0, 1) + number * 86_400_000).toISOString();
  return {
    number,
    dealType: 'monthly',
    status: 'published',
    showOnEnglish: true,
    depositKrw: 3_000_000,
    monthlyRentKrw: 1_500_000,
    monthlyRentUsd: null,
    priceKrw: null,
    maintenanceFeeKrw: 100_000,
    exclusiveAreaM2: 84,
    supplyAreaM2: 110,
    rooms: 3,
    bathrooms: 2,
    floor: 5,
    totalFloors: 15,
    buildingType: 'apartment',
    approvalDate: '2018-05-01',
    direction: 'S',
    parkingSpaces: 1,
    neighborhoodKo: '안정리',
    neighborhoodEn: 'Anjeong-ri',
    exactAddress: '평택시 팽성읍 안정리 1-1 101동 501호',
    lat: 36.9634,
    lng: 127.0312,
    nearestGate: 'Main Gate',
    minutesToGate: 10,
    availableFrom: '',
    options: ['parking'],
    photos: ['/uploads-dev/a.jpg'],
    titleKo: '안정리 3룸 아파트',
    titleEn: '3BR apartment in Anjeong-ri',
    descriptionKo: '깨끗한 집입니다.',
    descriptionEn: 'A clean home.',
    createdAt: created,
    updatedAt: created,
    updatedBy: 'a@test.com',
    ...overrides,
  };
}

export const pub = (overrides: Partial<Listing> = {}) => toPublicListing(makeListing(overrides));

export function makeSettings(overrides: Partial<SiteSettings> = {}): SiteSettings {
  return {
    officeName: '테스트 공인중개사사무소',
    officeAddress: '평택시 팽성읍 안정리 1',
    registrationNumber: '41220-2026-00001',
    brokerName: '홍길동',
    phone: '031-000-0000',
    email: 'office@test.com',
    kakaoChannelUrl: 'https://pf.kakao.com/_test/chat',
    whatsappNumber: '821000000000',
    krwPerUsd: 1500,
    ohaMaxDepositKrw: 5_000_000,
    ohaTable: [],
    ...overrides,
  };
}

/** 모든 필드가 올바른 매물 입력 폼. 값이 ''이면 그 필드를 비운다. */
export function validForm(overrides: Record<string, string> = {}): FormData {
  const base: Record<string, string> = {
    dealType: 'monthly', status: 'published', showOnEnglish: 'on',
    depositKrw: '3000000', monthlyRentKrw: '1500000', monthlyRentUsd: '', priceKrw: '',
    maintenanceFeeKrw: '100000', exclusiveAreaM2: '84', supplyAreaM2: '110',
    rooms: '3', bathrooms: '2', floor: '5', totalFloors: '15',
    buildingType: 'apartment', approvalDate: '2018-05-01', direction: 'S', parkingSpaces: '1',
    neighborhoodKo: '안정리', neighborhoodEn: 'Anjeong-ri', exactAddress: '팽성읍 안정리 1-1',
    lat: '36.9634', lng: '127.0312', nearestGate: 'Main Gate', minutesToGate: '10', availableFrom: '',
    titleKo: '제목', titleEn: 'Title', descriptionKo: '설명', descriptionEn: 'Description',
    ...overrides,
  };
  const fd = new FormData();
  for (const [k, v] of Object.entries(base)) fd.set(k, v);
  fd.append('options', 'parking');
  fd.append('options', 'pets');
  fd.append('photos', '/uploads-dev/a.jpg');
  return fd;
}

/** 올바른 설정 폼. */
export function settingsForm(overrides: Record<string, string> = {}): FormData {
  const base: Record<string, string> = {
    officeName: '사무소', officeAddress: '주소', registrationNumber: '41220-2026-00001', brokerName: '홍길동',
    phone: '031-000-0000', email: 'office@test.com', kakaoChannelUrl: 'https://pf.kakao.com/_x/chat',
    whatsappNumber: '821012345678', krwPerUsd: '1400', ohaMaxDepositKrw: '5000000',
    ...overrides,
  };
  const fd = new FormData();
  for (const [k, v] of Object.entries(base)) fd.set(k, v);
  return fd;
}
