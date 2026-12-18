import type { Locale } from '@/lib/i18n';
import { DEAL_TYPES, type DealType, type PublicListing, type SiteSettings } from './types';
import { availableRanks, isOhaEligible } from './oha';

export interface SearchCriteria {
  dealType?: DealType;
  minPrice?: number;
  maxPrice?: number;
  minRooms?: number;
  neighborhood?: string;
  rank?: string;
  withDependents: boolean;
}

type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() ?? '';
const nonNegInt = (v: string): number | undefined => {
  const n = Number(v.replace(/,/g, ''));
  return v !== '' && Number.isInteger(n) && n >= 0 ? n : undefined;
};

/** URL 검색 조건(deal, min, max, rooms, area, rank, family)을 읽는다. 잘못된 값은 버린다. */
export function parseCriteria(p: Params, s: SiteSettings): SearchCriteria {
  const c: SearchCriteria = { withDependents: first(p.family) === '1' };
  const deal = first(p.deal);
  if ((DEAL_TYPES as readonly string[]).includes(deal)) c.dealType = deal as DealType;
  const set = <K extends 'minPrice' | 'maxPrice' | 'minRooms'>(k: K, key: string) => {
    const n = nonNegInt(first(p[key]));
    if (n !== undefined) c[k] = n;
  };
  set('minPrice', 'min');
  set('maxPrice', 'max');
  set('minRooms', 'rooms');
  const area = first(p.area);
  if (area) c.neighborhood = area;
  const rank = first(p.rank);
  if (rank && availableRanks(s).includes(rank)) c.rank = rank;
  return c;
}

const priceOf = (l: PublicListing) => (l.dealType === 'monthly' ? l.monthlyRentKrw : l.priceKrw);
/** 값을 모르는 매물은 그 조건을 쓸 때만 뺀다. */
const atLeast = (v: number | null, min: number | undefined) => min === undefined || (v != null && v >= min);
const atMost = (v: number | null, max: number | undefined) => max === undefined || (v != null && v <= max);
const areaOf = (l: PublicListing, locale: Locale) => (locale === 'ko' ? l.neighborhoodKo : l.neighborhoodEn);

/** 공개 목록에 보여 줄 매물을 고르고 최신순으로 정렬한다. */
export function filterListings(ls: PublicListing[], c: SearchCriteria, locale: Locale, s: SiteSettings): PublicListing[] {
  return ls
    .filter((l) => l.status === 'published' && (locale === 'ko' || l.showOnEnglish))
    .filter((l) => !c.dealType || l.dealType === c.dealType)
    .filter((l) => atLeast(priceOf(l), c.minPrice))
    .filter((l) => atMost(priceOf(l), c.maxPrice))
    .filter((l) => atLeast(l.rooms, c.minRooms))
    .filter((l) => !c.neighborhood || areaOf(l, locale) === c.neighborhood)
    .filter((l) => !c.rank || isOhaEligible(l, c.rank, c.withDependents, s))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** 첫 화면 '새로 올라온 매물' 기준: 처음 등록한 지 하루(24시간) 이내. 순서는 받은 그대로 둔다. */
export const RECENT_WINDOW_MS = 24 * 60 * 60 * 1000;
export function recentListings<T extends { createdAt: string }>(ls: T[], now: Date): T[] {
  const since = now.getTime() - RECENT_WINDOW_MS;
  return ls.filter((l) => Date.parse(l.createdAt) >= since);
}

export function neighborhoodsOf(ls: PublicListing[], locale: Locale): string[] {
  return [...new Set(ls.map((l) => areaOf(l, locale)).filter(Boolean))].sort((a, b) => a.localeCompare(b, locale));
}
