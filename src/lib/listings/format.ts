import { fmt, getDictionary, type Locale } from '@/lib/i18n';
import type { PublicListing } from './types';
import { rentInUsd } from './oha';

const num = (n: number) => n.toLocaleString('en-US');

/** 250000000 → '2억 5,000만', 5000000 → '500만', 0 → '0' */
export function formatKrwKorean(n: number): string {
  if (n === 0) return '0';
  const eok = Math.floor(n / 100_000_000);
  const man = Math.floor((n % 100_000_000) / 10_000);
  if (eok === 0 && man === 0) return num(n);
  return [eok ? `${eok}억` : '', man ? `${num(man)}만` : ''].filter(Boolean).join(' ');
}

/** 카드와 상세 맨 위에 쓰는 가격 한 줄. 금액을 비워 둔 매물은 "가격 문의". */
export function formatPrice(l: PublicListing, locale: Locale, krwPerUsd: number | null): string {
  const ko = locale === 'ko';
  if (l.dealType === 'monthly') {
    if (ko) {
      if (l.monthlyRentKrw == null) return '월세 가격 문의';
      return l.depositKrw == null
        ? `월세 ${formatKrwKorean(l.monthlyRentKrw)}`
        : `월세 ${formatKrwKorean(l.depositKrw)} / ${formatKrwKorean(l.monthlyRentKrw)}`;
    }
    const usd = rentInUsd(l, krwPerUsd);
    if (usd) return `${usd.converted ? '≈ ' : ''}$${num(usd.usd)}/mo`;
    return l.monthlyRentKrw == null ? 'Rent on request' : `₩${num(l.monthlyRentKrw)}/mo`;
  }
  const label = ko ? (l.dealType === 'jeonse' ? '전세' : '매매') : l.dealType === 'jeonse' ? 'Jeonse' : 'For sale';
  if (l.priceKrw == null) return ko ? `${label} 가격 문의` : `${label} – price on request`;
  return ko ? `${label} ${formatKrwKorean(l.priceKrw)}` : `${label} ₩${num(l.priceKrw)}`;
}

/** 제목. 비워 두면 동네와 건물 종류로 만든다(예: '안정리 아파트', 'Villa in Anjeong-ri'). */
export function listingTitle(l: PublicListing, locale: Locale): string {
  const ko = locale === 'ko';
  const title = (ko ? l.titleKo : l.titleEn).trim();
  if (title) return title;
  const type = getDictionary(locale).buildingTypes[l.buildingType];
  const area = (ko ? l.neighborhoodKo : l.neighborhoodEn).trim();
  if (!area) return type;
  return ko ? `${area} ${type}` : `${type} in ${area}`;
}

/** '방 3개 / 욕실 2개'. 비운 쪽은 빼고, 둘 다 비면 ''. */
export function roomsBathsText(l: PublicListing, locale: Locale): string {
  const L = getDictionary(locale).listing;
  return [l.rooms != null ? fmt(L.roomsValue, { n: l.rooms }) : '', l.bathrooms != null ? fmt(L.bathsValue, { n: l.bathrooms }) : '']
    .filter(Boolean)
    .join(' / ');
}
