import { notFound } from 'next/navigation';
import { getDictionary, isLocale } from '@/lib/i18n';
import { loadData } from '@/lib/data/server';
import { toPublicListing } from '@/lib/listings/public';
import { filterListings, recentListings } from '@/lib/listings/search';
import { availableRanks } from '@/lib/listings/oha';
import { DEAL_TYPES } from '@/lib/listings/types';
import { ListingCard } from '@/components/public/ListingCard';
import { ListingCarousel } from '@/components/public/ListingCarousel';

export const instant = false;

const field = 'w-full rounded-md border-0 bg-white px-3 py-2.5 text-ink focus-visible:outline-2 focus-visible:outline-straw';

export default async function Home({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDictionary(locale);
  const data = await loadData();
  const [all, settings] = await Promise.all([data.listings.list(), data.settings.get()]);
  // 공개 매물 전체(최신순). 그중 등록한 지 1시간 이내인 것은 위의 '새로 올라온 매물'에도 나온다.
  const visible = filterListings(all.map(toPublicListing), { withDependents: false }, locale, settings);
  const recent = recentListings(visible, new Date());
  const ranks = locale === 'en' ? availableRanks(settings) : [];

  return (
    <main>
      <section className="bg-pine text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 md:grid-cols-[1.2fr_1fr] md:items-end">
          <div>
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{d.home.heroTitle}</h1>
            <p className="mt-4 max-w-[48ch] text-lg text-white/85">{d.home.heroSubtitle}</p>
            {d.home.enIntro && <p className="mt-4 max-w-[60ch] text-white/85">{d.home.enIntro}</p>}
          </div>
          <form action={`/${locale}/listings`} method="get" className="space-y-3 rounded-md bg-pine-dark p-5">
            {ranks.length > 0 && (
              <div className="grid grid-cols-[1fr_auto] items-end gap-3">
                <label className="block text-sm">
                  <span className="mb-1 block text-white/80">{d.oha.rank}</span>
                  <select name="rank" className={field} defaultValue="">
                    <option value="">{d.search.any}</option>
                    {ranks.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </label>
                <label className="flex items-center gap-2 pb-2.5 text-sm">
                  <input type="checkbox" name="family" value="1" className="h-5 w-5 accent-straw" />
                  {d.oha.withDependents}
                </label>
              </div>
            )}
            <label className="block text-sm">
              <span className="mb-1 block text-white/80">{d.search.dealType}</span>
              <select name="deal" className={field} defaultValue={locale === 'en' ? 'monthly' : ''}>
                <option value="">{d.search.any}</option>
                {DEAL_TYPES.map((t) => <option key={t} value={t}>{d.dealTypes[t]}</option>)}
              </select>
            </label>
            <button type="submit" className="w-full rounded-md bg-straw px-5 py-3 font-semibold text-ink hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              {d.search.submit}
            </button>
          </form>
        </div>
      </section>
      {recent.length > 0 && (
        <section aria-labelledby="recent-heading" className="mx-auto max-w-6xl px-5 pt-10">
          <h2 id="recent-heading" className="mb-5 text-xl font-bold">
            {d.home.latest} <span className="font-normal text-stone">{recent.length}</span>
          </h2>
          <ListingCarousel labels={{ prev: d.home.prev, next: d.home.next }}>
            {recent.map((l) => <ListingCard key={l.number} listing={l} locale={locale} krwPerUsd={settings.krwPerUsd} />)}
          </ListingCarousel>
        </section>
      )}
      <section aria-labelledby="all-heading" className="mx-auto max-w-6xl px-5 py-10">
        <h2 id="all-heading" className="mb-5 text-xl font-bold">
          {d.home.all} <span className="font-normal text-stone">{visible.length}</span>
        </h2>
        {visible.length === 0 ? (
          <p className="rounded-md border border-dashed border-line bg-white p-8 text-center text-stone">{d.search.noResults}</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((l) => <ListingCard key={l.number} listing={l} locale={locale} krwPerUsd={settings.krwPerUsd} />)}
          </div>
        )}
      </section>
    </main>
  );
}
