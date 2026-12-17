import type { Locale } from '@/lib/i18n';
import { DEAL_TYPES, type DealType, type PublicListing, type SiteSettings } from './types';
import { availableRanks, isOhaEligible } from './oha';

export interface SearchCriteria {
  dealType?: DealType;
  minPrice?: number;
  maxPrice?: number;
  minRooms?: number;
  neighborhood?: string;
  maxMinutesToGate?: number;
  rank?: string;
  withDependents: boolean;
}

type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() ?? '';
const nonNegInt = (v: string): number | undefined => {
  const n = Number(v.replace(/,/g, ''));
  return v !== '' && Number.isInteger(n) && n >= 0 ? n : undefined;
};

/** URL 검색 조건(deal, min, max, rooms, area, gate, rank, family)을 읽는다. 잘못된 값은 버린다. */
export function parseCriteria(p: Params, s: SiteSettings): SearchCriteria {
  const c: SearchCriteria = { withDependents: first(p.family) === '1' };
  const deal = first(p.deal);
  if ((DEAL_TYPES as readonly string[]).includes(deal)) c.dealType = deal as DealType;
  const set = <K extends 'minPrice' | 'maxPrice' | 'minRooms' | 'maxMinutesToGate'>(k: K, key: string) => {
    const n = nonNegInt(first(p[key]));
    if (n !== undefined) c[k] = n;
  };
  set('minPrice', 'min');
  set('maxPrice', 'max');
  set('minRooms', 'rooms');
  set('maxMinutesToGate', 'gate');
  const area = first(p.area);
  if (area) c.neighborhood = area;
  const rank = first(p.rank);
  if (rank && availableRanks(s).includes(rank)) c.rank = rank;
  return c;
}

const priceOf = (l: PublicListing) => (l.dealType === 'monthly' ? l.monthlyRentKrw : l.priceKrw) ?? 0;
const areaOf = (l: PublicListing, locale: Locale) => (locale === 'ko' ? l.neighborhoodKo : l.neighborhoodEn);

/** 공개 목록에 보여 줄 매물을 고르고 최신순으로 정렬한다. */
export function filterListings(ls: PublicListing[], c: SearchCriteria, locale: Locale, s: SiteSettings): PublicListing[] {
  return ls
    .filter((l) => l.status === 'published' && (locale === 'ko' || l.showOnEnglish))
    .filter((l) => !c.dealType || l.dealType === c.dealType)
    .filter((l) => c.minPrice === undefined || priceOf(l) >= c.minPrice)
    .filter((l) => c.maxPrice === undefined || priceOf(l) <= c.maxPrice)
    .filter((l) => c.minRooms === undefined || l.rooms >= c.minRooms)
    .filter((l) => !c.neighborhood || areaOf(l, locale) === c.neighborhood)
    .filter((l) => c.maxMinutesToGate === undefined || l.minutesToGate <= c.maxMinutesToGate)
    .filter((l) => !c.rank || isOhaEligible(l, c.rank, c.withDependents, s))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function neighborhoodsOf(ls: PublicListing[], locale: Locale): string[] {
  return [...new Set(ls.map((l) => areaOf(l, locale)).filter(Boolean))].sort((a, b) => a.localeCompare(b, locale));
}
