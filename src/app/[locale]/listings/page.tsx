import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fmt, getDictionary, isLocale } from '@/lib/i18n';
import { loadData } from '@/lib/data/server';
import { toPublicListing } from '@/lib/listings/public';
import { listingTitle } from '@/lib/listings/format';
import { filterListings, neighborhoodsOf, parseCriteria } from '@/lib/listings/search';
import { availableRanks } from '@/lib/listings/oha';
import { ListingCard } from '@/components/public/ListingCard';
import { ListingMap } from '@/components/public/ListingMap';
import { SearchForm } from '@/components/public/SearchForm';

/** 요청마다 데이터를 읽는 페이지(빠른 화면 전환 검사에서 제외). 없는 매물은 notFound() → 찾을 수 없음 화면 + noindex. */
export const instant = false;

export async function generateMetadata({ params }: PageProps<'/[locale]/listings'>): Promise<Metadata> {
  const { locale } = await params;
  return { title: getDictionary(isLocale(locale) ? locale : 'en').nav.listings };
}

export default async function ListingsPage({ params, searchParams }: PageProps<'/[locale]/listings'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDictionary(locale);
  const data = await loadData();
  const [all, settings] = await Promise.all([data.listings.list(), data.settings.get()]);
  const pub = all.map(toPublicListing);
  const visible = filterListings(pub, { withDependents: false }, locale, settings);
  const criteria = parseCriteria(await searchParams, settings);
  const results = filterListings(pub, criteria, locale, settings);

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-5 pt-12 pb-20">
      <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.01em] text-brand sm:text-[40px]">{d.search.title}</h1>
      <SearchForm locale={locale} criteria={criteria} neighborhoods={neighborhoodsOf(visible, locale)} ranks={availableRanks(settings)} />
      <p className="text-[21px] font-semibold tracking-[-0.01em]" aria-live="polite">{fmt(d.search.results, { n: results.length })}</p>
      {results.length === 0 ? (
        <p className="rounded-xl bg-white p-10 text-center text-muted shadow-card">{d.search.noResults}</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_minmax(320px,40%)]">
          <div className="grid gap-5 sm:grid-cols-2">
            {results.map((l) => <ListingCard key={l.number} listing={l} locale={locale} krwPerUsd={settings.krwPerUsd} />)}
          </div>
          <div className="h-80 overflow-hidden rounded-xl shadow-card lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)]">
            <ListingMap
              points={results.flatMap((l) =>
                l.lat != null && l.lng != null
                  ? [{ number: l.number, lat: l.lat, lng: l.lng, label: `#${l.number} ${listingTitle(l, locale)}`, href: `/${locale}/listings/${l.number}` }]
                  : [],
              )}
            />
          </div>
        </div>
      )}
    </main>
  );
}
