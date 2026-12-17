import type { Locale } from '@/lib/i18n';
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

export function formatPrice(l: PublicListing, locale: Locale, krwPerUsd: number | null): string {
  if (l.dealType === 'monthly') {
    if (locale === 'ko') return `월세 ${formatKrwKorean(l.depositKrw)} / ${formatKrwKorean(l.monthlyRentKrw ?? 0)}`;
    const usd = rentInUsd(l, krwPerUsd);
    if (usd) return `${usd.converted ? '≈ ' : ''}$${num(usd.usd)}/mo`;
    return `₩${num(l.monthlyRentKrw ?? 0)}/mo`;
  }
  const price = l.priceKrw ?? 0;
  if (locale === 'ko') return `${l.dealType === 'jeonse' ? '전세' : '매매'} ${formatKrwKorean(price)}`;
  return `${l.dealType === 'jeonse' ? 'Jeonse' : 'For sale'} ₩${num(price)}`;
}
