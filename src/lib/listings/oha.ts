import { OHA_RANKS, type PublicListing, type SiteSettings } from './types';

export function rentInUsd(l: PublicListing, krwPerUsd: number | null): { usd: number; converted: boolean } | null {
  if (l.dealType !== 'monthly') return null;
  if (l.monthlyRentUsd != null) return { usd: l.monthlyRentUsd, converted: false };
  if (l.monthlyRentKrw == null || !krwPerUsd || krwPerUsd <= 0) return null;
  return { usd: Math.round(l.monthlyRentKrw / krwPerUsd), converted: true };
}

/** 한도가 하나라도 설정된(0보다 큰) 계급만 OHA_RANKS 순서로 돌려준다. */
export function availableRanks(s: SiteSettings): string[] {
  const set = new Set(s.ohaTable.filter((r) => r.withDependentsUsd > 0 || r.withoutDependentsUsd > 0).map((r) => r.rank));
  return OHA_RANKS.filter((r) => set.has(r));
}

export function isOhaEligible(l: PublicListing, rank: string, withDependents: boolean, s: SiteSettings): boolean {
  if (l.dealType !== 'monthly' || l.depositKrw == null || l.depositKrw > s.ohaMaxDepositKrw) return false;
  const row = s.ohaTable.find((r) => r.rank === rank);
  const limit = row ? (withDependents ? row.withDependentsUsd : row.withoutDependentsUsd) : 0;
  if (limit <= 0) return false;
  const rent = rentInUsd(l, s.krwPerUsd);
  return rent != null && rent.usd <= limit;
}
