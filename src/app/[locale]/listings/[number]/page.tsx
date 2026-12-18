import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { fmt, getDictionary, isLocale, type Locale } from '@/lib/i18n';
import { loadData } from '@/lib/data/server';
import { toPublicListing } from '@/lib/listings/public';
import { formatKrwKorean, formatPrice, listingTitle, roomsBathsText } from '@/lib/listings/format';
import type { PublicListing } from '@/lib/listings/types';
import { PhotoCarousel } from '@/components/public/PhotoCarousel';
import { ListingMap } from '@/components/public/ListingMap';

/** 요청마다 데이터를 읽는 페이지(빠른 화면 전환 검사에서 제외). 없는 매물은 notFound() → 찾을 수 없음 화면 + noindex. */
export const instant = false;

/** 공개 상세에 보여 줄 수 있는 매물만 돌려준다(숨김, 영어 비공개면 null). */
const getVisible = cache(async (locale: Locale, raw: string): Promise<PublicListing | null> => {
  if (!/^\d+$/.test(raw)) return null;
  const l = await (await loadData()).listings.getByNumber(Number(raw));
  if (!l || l.status === 'hidden' || (locale === 'en' && !l.showOnEnglish)) return null;
  return toPublicListing(l);
});

export async function generateMetadata({ params }: PageProps<'/[locale]/listings/[number]'>): Promise<Metadata> {
  const { locale, number } = await params;
  if (!isLocale(locale)) return {};
  const l = await getVisible(locale, number);
  return l ? { title: `#${l.number} ${listingTitle(l, locale)}` } : {};
}

const won = (n: number | null, locale: Locale) =>
  n == null ? '' : locale === 'ko' ? `${formatKrwKorean(n)}원` : `₩${n.toLocaleString('en-US')}`;

export default async function ListingPage({ params }: PageProps<'/[locale]/listings/[number]'>) {
  const { locale, number } = await params;
  if (!isLocale(locale)) notFound();
  const l = await getVisible(locale, number);
  if (!l) notFound();
  const settings = await (await loadData()).settings.get();
  const d = getDictionary(locale);
  const L = d.listing;
  const ko = locale === 'ko';
  const title = listingTitle(l, locale);
  const description = ko ? l.descriptionKo : l.descriptionEn;
  const hasMap = l.lat != null && l.lng != null;

  // 비워 둔 항목은 표에서 뺀다.
  const rows = ([
    [d.search.dealType, d.dealTypes[l.dealType]],
    ...(l.dealType === 'monthly'
      ? [[L.deposit, won(l.depositKrw, locale)], [L.monthlyRent, won(l.monthlyRentKrw, locale)]]
      : [[L.price, won(l.priceKrw, locale)]]),
    [L.maintenanceFee, won(l.maintenanceFeeKrw, locale)],
    [L.area, l.exclusiveAreaM2 == null ? '' : fmt(L.exclusiveArea, { n: l.exclusiveAreaM2 })],
    [L.buildingType, d.buildingTypes[l.buildingType]],
    [L.roomsBaths, roomsBathsText(l, locale)],
    [L.location, ko ? l.neighborhoodKo : l.neighborhoodEn],
  ] as [string, string][]).filter(([, v]) => v);

  return (
    <main className="mx-auto max-w-6xl px-5 pt-10 pb-20">
      {l.status === 'completed' && (
        <p role="status" className="mb-6 rounded-xl bg-house px-6 py-4 font-semibold text-white">{L.completedBanner}</p>
      )}
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <PhotoCarousel photos={l.photos} alt={title} labels={{ prev: L.prevPhoto, next: L.nextPhoto, noPhoto: L.noPhoto }} />
          {description && (
            <section>
              <h2 className="mb-3 text-[21px] font-semibold tracking-[-0.01em]">{L.description}</h2>
              <p className="max-w-[70ch] whitespace-pre-line leading-relaxed">{description}</p>
            </section>
          )}
        </div>
        <aside className="space-y-5">
          <div>
            <p className="text-[14px] text-muted">{L.number} #{l.number}</p>
            <h1 className="mt-1 text-[28px] font-semibold leading-tight tracking-[-0.01em] text-brand">{title}</h1>
            <p className="mt-3 text-[32px] font-semibold tracking-[-0.02em]">{formatPrice(l, locale, settings.krwPerUsd)}</p>
          </div>
          <dl className="divide-y divide-line/70 rounded-xl bg-white shadow-card">
            {rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3 px-5 py-3 text-[15px]">
                <dt className="text-muted">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="rounded-xl bg-mint px-5 py-4 text-[15px]">{fmt(L.contactHint, { n: l.number })}</p>
          {hasMap && (
            <div>
              <div className="h-64 overflow-hidden rounded-xl shadow-card">
                <ListingMap zoom={15} points={[{ number: l.number, lat: l.lat!, lng: l.lng!, label: `#${l.number}`, href: `/${locale}/listings/${l.number}` }]} />
              </div>
              <p className="mt-2 text-sm text-muted">{L.approximateLocation}</p>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
