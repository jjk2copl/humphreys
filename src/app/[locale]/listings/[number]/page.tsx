import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { fmt, getDictionary, isLocale, type Locale } from '@/lib/i18n';
import { loadData } from '@/lib/data/server';
import { toPublicListing } from '@/lib/listings/public';
import { formatKrwKorean, formatPrice } from '@/lib/listings/format';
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
  return l ? { title: `#${l.number} ${locale === 'ko' ? l.titleKo : l.titleEn}` } : {};
}

const won = (n: number, locale: Locale) => (locale === 'ko' ? `${formatKrwKorean(n)}원` : `₩${n.toLocaleString('en-US')}`);

export default async function ListingPage({ params }: PageProps<'/[locale]/listings/[number]'>) {
  const { locale, number } = await params;
  if (!isLocale(locale)) notFound();
  const l = await getVisible(locale, number);
  if (!l) notFound();
  const settings = await (await loadData()).settings.get();
  const d = getDictionary(locale);
  const L = d.listing;
  const ko = locale === 'ko';
  const title = ko ? l.titleKo : l.titleEn;

  const rows: [string, string][] = [
    [d.search.dealType, d.dealTypes[l.dealType]],
    ...(l.dealType === 'monthly'
      ? ([[L.deposit, won(l.depositKrw, locale)], [L.monthlyRent, won(l.monthlyRentKrw ?? 0, locale)]] as [string, string][])
      : ([[L.price, won(l.priceKrw ?? 0, locale)]] as [string, string][])),
    [L.maintenanceFee, won(l.maintenanceFeeKrw, locale)],
    [L.area, [fmt(L.exclusiveArea, { n: l.exclusiveAreaM2 }), l.supplyAreaM2 ? fmt(L.supplyArea, { n: l.supplyAreaM2 }) : ''].filter(Boolean).join(' / ')],
    [L.buildingType, d.buildingTypes[l.buildingType]],
    [L.roomsBaths, fmt(L.roomsBathsValue, { rooms: l.rooms, baths: l.bathrooms })],
    [L.floor, fmt(L.floorValue, { floor: l.floor, total: l.totalFloors })],
    [L.direction, d.directions[l.direction]],
    [L.parking, fmt(L.parkingValue, { n: l.parkingSpaces })],
    [L.approvalDate, l.approvalDate],
    [L.availableFrom, l.availableFrom || L.availableNow],
    [L.location, ko ? l.neighborhoodKo : l.neighborhoodEn],
    [L.nearestGate, fmt(L.gateValue, { gate: l.nearestGate, n: l.minutesToGate })],
  ];
  if (l.options.length) rows.push([L.options, l.options.map((o) => d.options[o]).join(', ')]);

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      {l.status === 'completed' && (
        <p role="status" className="mb-6 rounded-md bg-ink px-5 py-3 font-semibold text-white">{L.completedBanner}</p>
      )}
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <PhotoCarousel photos={l.photos} alt={title} labels={{ prev: L.prevPhoto, next: L.nextPhoto, noPhoto: L.noPhoto }} />
          <section>
            <h2 className="mb-3 text-lg font-bold">{L.description}</h2>
            <p className="max-w-[70ch] whitespace-pre-line leading-relaxed">{ko ? l.descriptionKo : l.descriptionEn}</p>
          </section>
        </div>
        <aside className="space-y-5">
          <div>
            <p className="text-sm font-semibold text-pine">{L.number} #{l.number}</p>
            <h1 className="mt-1 text-2xl font-bold leading-snug">{title}</h1>
            <p className="mt-3 text-3xl font-bold">{formatPrice(l, locale, settings.krwPerUsd)}</p>
            <p className="mt-3 inline-block rounded-full bg-straw px-3 py-1 font-semibold">{fmt(L.gateValue, { gate: l.nearestGate, n: l.minutesToGate })}</p>
          </div>
          <dl className="divide-y divide-line rounded-md border border-line bg-white">
            {rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3 px-4 py-2.5 text-sm">
                <dt className="text-stone">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="rounded-md bg-pine/10 px-4 py-3 text-sm">{fmt(L.contactHint, { n: l.number })}</p>
          <div>
            <div className="h-64 overflow-hidden rounded-md border border-line">
              <ListingMap zoom={15} points={[{ number: l.number, lat: l.lat, lng: l.lng, label: `#${l.number}`, href: `/${locale}/listings/${l.number}` }]} />
            </div>
            <p className="mt-2 text-sm text-stone">{L.approximateLocation}</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
