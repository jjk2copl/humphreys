import type { Listing, SiteSettings } from '@/lib/listings/types';

/**
 * 개발·테스트용 샘플 데이터. 모든 내용은 가짜이며 "(샘플)" 표시가 붙어 있다.
 * 운영(supabase) 초기값과는 관계없다.
 */
const P = (n: number) => `/samples/house-${n}.svg`;

type Seed = Omit<Listing, 'number' | 'createdAt' | 'updatedAt' | 'updatedBy'>;

const base: Omit<Seed, 'titleKo' | 'titleEn' | 'descriptionKo' | 'descriptionEn'> = {
  dealType: 'monthly',
  status: 'published',
  showOnEnglish: true,
  depositKrw: 2_000_000,
  monthlyRentKrw: 1_500_000,
  monthlyRentUsd: null,
  priceKrw: null,
  maintenanceFeeKrw: 100_000,
  exclusiveAreaM2: 84,
  rooms: 3,
  bathrooms: 2,
  buildingType: 'apartment',
  neighborhoodKo: '안정리',
  neighborhoodEn: 'Anjeong-ri',
  lat: 36.9655,
  lng: 127.0525,
  photos: [P(1), P(2), P(3)],
};

const seeds: Seed[] = [
  {
    ...base,
    titleKo: '(샘플) 안정리 3룸 신축 아파트',
    titleEn: '(Sample) New 3BR apartment in Anjeong-ri',
    descriptionKo: '(샘플) 메인 게이트까지 차로 10분. 채광이 좋고 주차 1대 가능합니다.',
    descriptionEn: '(Sample) 10 minutes by car to the Main Gate. Bright unit with one parking space.',
  },
  {
    ...base,
    depositKrw: 1_000_000,
    monthlyRentKrw: 1_100_000,
    rooms: 2,
    bathrooms: 1,
    exclusiveAreaM2: 59,
    buildingType: 'villa',
    lat: 36.9631,
    lng: 127.0488,
    photos: [P(2), P(1)],
    titleKo: '(샘플) 게이트 도보권 2룸 빌라, 반려동물 가능',
    titleEn: '(Sample) 2BR villa, walk to the gate, pets OK',
    descriptionKo: '(샘플) 가구 포함, 반려동물 가능. 도보 5분 거리입니다.',
    descriptionEn: '(Sample) Furnished and pet friendly. Five-minute walk to the gate.',
  },
  {
    ...base,
    monthlyRentKrw: 2_600_000,
    monthlyRentUsd: 1850,
    rooms: 4,
    bathrooms: 2,
    exclusiveAreaM2: 120,
    buildingType: 'house',
    neighborhoodKo: '송화리',
    neighborhoodEn: 'Songhwa-ri',
    lat: 36.9712,
    lng: 127.0154,
    photos: [P(3), P(2)],
    titleKo: '(샘플) 송화리 마당 있는 단독주택',
    titleEn: '(Sample) Single-family house with a yard in Songhwa-ri',
    descriptionKo: '(샘플) 마당과 주차 2대. 집주인이 달러로 월세를 정한 매물입니다.',
    descriptionEn: '(Sample) Yard and two parking spaces. Rent is quoted in US dollars.',
  },
  {
    ...base,
    depositKrw: 500_000,
    monthlyRentKrw: 900_000,
    rooms: 1,
    bathrooms: 1,
    exclusiveAreaM2: 33,
    buildingType: 'officetel',
    neighborhoodKo: '팽성읍',
    neighborhoodEn: 'Paengseong-eup',
    lat: 36.9580,
    lng: 127.0390,
    photos: [],
    titleKo: '(샘플) 팽성읍 원룸 오피스텔 (사진 준비 중)',
    titleEn: '(Sample) Studio officetel in Paengseong (photos coming)',
    descriptionKo: '(샘플) 사진이 아직 없는 매물입니다.',
    descriptionEn: '(Sample) Photos have not been uploaded yet.',
  },
  {
    ...base,
    depositKrw: 30_000_000,
    monthlyRentKrw: 1_200_000,
    titleKo: '(샘플) 보증금이 큰 3룸 월세',
    titleEn: '(Sample) 3BR monthly rental with a large deposit',
    descriptionKo: '(샘플) 보증금이 커서 OHA 검색에서는 제외됩니다.',
    descriptionEn: '(Sample) Excluded from OHA search because of the large deposit.',
    lat: 36.9688,
    lng: 127.0571,
  },
  {
    ...base,
    dealType: 'jeonse',
    showOnEnglish: false,
    depositKrw: 0,
    monthlyRentKrw: null,
    priceKrw: 180_000_000,
    neighborhoodKo: '고덕동',
    neighborhoodEn: 'Godeok-dong',
    lat: 37.0412,
    lng: 127.0503,
    titleKo: '(샘플) 고덕동 전세 아파트',
    titleEn: '',
    descriptionKo: '(샘플) 한국어 사이트에만 보이는 전세 매물입니다.',
    descriptionEn: '',
  },
  {
    ...base,
    dealType: 'sale',
    showOnEnglish: false,
    depositKrw: 0,
    monthlyRentKrw: null,
    priceKrw: 320_000_000,
    rooms: 3,
    lat: 36.9601,
    lng: 127.0602,
    titleKo: '(샘플) 안정리 매매 아파트',
    titleEn: '',
    descriptionKo: '(샘플) 매매 매물입니다.',
    descriptionEn: '',
  },
  {
    ...base,
    monthlyRentKrw: 1_350_000,
    rooms: 2,
    bathrooms: 1,
    exclusiveAreaM2: 64,
    lat: 36.9667,
    lng: 127.0449,
    photos: [P(1)],
    titleKo: '(샘플) 2월 입주 가능한 2룸 아파트',
    titleEn: '(Sample) 2BR apartment available in February',
    descriptionKo: '(샘플) 2027년 2월부터 입주할 수 있습니다.',
    descriptionEn: '(Sample) Available from February 2027.',
  },
];

export function sampleListings(): Listing[] {
  return seeds.map((s, i) => {
    const t = new Date(Date.UTC(2026, 10, 1 + i)).toISOString();
    return { ...s, number: i + 1, createdAt: t, updatedAt: t, updatedBy: 'seed' };
  });
}

export function sampleSettings(): SiteSettings {
  return {
    officeName: '(샘플) 공인중개사사무소',
    officeAddress: '(샘플) 경기도 평택시 팽성읍',
    registrationNumber: '(샘플) 00000-0000-00000',
    brokerName: '(샘플) 홍길동',
    phone: '010-0000-0000',
    email: 'sample@example.com',
    kakaoChannelUrl: 'https://pf.kakao.com/_sample/chat',
    whatsappNumber: '821000000000',
    krwPerUsd: 1400,
    ohaMaxDepositKrw: 5_000_000,
    // 예시 값. 실제 OHA 금액이 아니다.
    ohaTable: [
      { rank: 'E-4', withDependentsUsd: 1000, withoutDependentsUsd: 850 },
      { rank: 'E-5', withDependentsUsd: 1100, withoutDependentsUsd: 950 },
      { rank: 'E-6', withDependentsUsd: 1300, withoutDependentsUsd: 1100 },
      { rank: 'E-7', withDependentsUsd: 1500, withoutDependentsUsd: 1250 },
      { rank: 'O-1', withDependentsUsd: 1400, withoutDependentsUsd: 1200 },
      { rank: 'O-2', withDependentsUsd: 1600, withoutDependentsUsd: 1350 },
      { rank: 'O-3', withDependentsUsd: 1900, withoutDependentsUsd: 1600 },
    ],
  };
}
