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

const field = 'h-11 w-full rounded-full border border-line bg-white px-5 text-[17px] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action';
const label = 'mb-1.5 block pl-5 text-[14px] text-muted';

export default async function Home({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDictionary(locale);
  const data = await loadData();
  const [all, settings] = await Promise.all([data.listings.list(), data.settings.get()]);
  // 공개 매물 전체(최신순). 그중 등록한 지 하루 이내인 것은 위의 '새로 올라온 매물'에도 나온다.
  const visible = filterListings(all.map(toPublicListing), { withDependents: false }, locale, settings);
  const recent = recentListings(visible, new Date());
  const ranks = locale === 'en' ? availableRanks(settings) : [];

  return (
    <main>
      {/* 맨 위: 연회색 바탕에 가운데 정렬 제목과 알약 모양 검색. */}
      <section className="bg-parchment">
        <div className="mx-auto max-w-3xl px-5 py-16 text-center sm:py-24">
          <h1 className="text-[34px] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[48px] lg:text-[56px] lg:leading-[1.07]">{d.home.heroTitle}</h1>
          <p className="mx-auto mt-4 max-w-[34ch] text-[19px] leading-snug text-muted sm:text-[21px]">{d.home.heroSubtitle}</p>
          {d.home.enIntro && <p className="mx-auto mt-4 max-w-[60ch] text-muted">{d.home.enIntro}</p>}
          <form action={`/${locale}/listings`} method="get" className="mx-auto mt-10 flex max-w-2xl flex-wrap items-end justify-center gap-3 text-left">
            {ranks.length > 0 && (
              <>
                <label className="block w-full sm:w-44">
                  <span className={label}>{d.oha.rank}</span>
                  <select name="rank" className={field} defaultValue="">
                    <option value="">{d.search.any}</option>
                    {ranks.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </label>
                <label className="flex h-11 items-center gap-2 px-2 text-[15px]">
                  <input type="checkbox" name="family" value="1" className="h-5 w-5 accent-action" />
                  {d.oha.withDependents}
                </label>
              </>
            )}
            <label className="block w-full sm:w-56">
              <span className={label}>{d.search.dealType}</span>
              <select name="deal" className={field} defaultValue={locale === 'en' ? 'monthly' : ''}>
                <option value="">{d.search.any}</option>
                {DEAL_TYPES.map((t) => <option key={t} value={t}>{d.dealTypes[t]}</option>)}
              </select>
            </label>
            <button type="submit" className="h-11 w-full rounded-full bg-action px-7 text-[17px] text-white transition-transform hover:bg-action-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action active:scale-95 sm:w-auto">
              {d.search.submit}
            </button>
          </form>
        </div>
      </section>
      {/* 새로 올라온 매물: 짙은 바탕 위에 흰 카드가 흘러간다. */}
      {recent.length > 0 && (
        <section aria-labelledby="recent-heading" className="bg-tile text-white">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
            <h2 id="recent-heading" className="mb-8 text-[28px] font-semibold tracking-[-0.02em] sm:text-[40px]">
              {d.home.latest} <span className="font-normal text-white/60">{recent.length}</span>
            </h2>
            <ListingCarousel labels={{ prev: d.home.prev, next: d.home.next }}>
              {recent.map((l) => <ListingCard key={l.number} listing={l} locale={locale} krwPerUsd={settings.krwPerUsd} />)}
            </ListingCarousel>
          </div>
        </section>
      )}
      <section aria-labelledby="all-heading" className="bg-white">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <h2 id="all-heading" className="mb-8 text-[28px] font-semibold tracking-[-0.02em] sm:text-[40px]">
            {d.home.all} <span className="font-normal text-muted">{visible.length}</span>
          </h2>
          {visible.length === 0 ? (
            <p className="rounded-[18px] bg-parchment p-10 text-center text-muted">{d.search.noResults}</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((l) => <ListingCard key={l.number} listing={l} locale={locale} krwPerUsd={settings.krwPerUsd} />)}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
