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

const field = 'h-11 w-full rounded-full border border-line bg-white px-5 text-[16px] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action';
const label = 'mb-1.5 block pl-4 text-[14px] font-semibold text-ink';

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
      {/* 맨 위: 크림색 바탕, 왼쪽 정렬 초록 제목과 알약 모양 검색. */}
      <section className="bg-ceramic">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
          <h1 className="max-w-[18ch] text-[34px] font-semibold leading-[1.2] tracking-[-0.01em] text-brand sm:text-[45px]">{d.home.heroTitle}</h1>
          <p className="mt-4 max-w-[40ch] text-[19px] leading-[1.75] text-muted">{d.home.heroSubtitle}</p>
          {d.home.enIntro && <p className="mt-3 max-w-[60ch] text-muted">{d.home.enIntro}</p>}
          <form action={`/${locale}/listings`} method="get" className="mt-8 flex max-w-3xl flex-wrap items-end gap-3">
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
            <button type="submit" className="h-11 w-full rounded-full bg-action px-6 text-[16px] font-semibold text-white transition-transform duration-200 hover:bg-action-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action active:scale-95 sm:w-auto">
              {d.search.submit}
            </button>
          </form>
        </div>
      </section>
      {/* 새로 올라온 매물: 짙은 초록 띠 위에 흰 카드가 흘러간다. */}
      {recent.length > 0 && (
        <section aria-labelledby="recent-heading" className="bg-house text-white">
          <div className="mx-auto max-w-6xl px-5 py-14 sm:py-16">
            <h2 id="recent-heading" className="mb-8 text-[28px] font-semibold tracking-[-0.01em] sm:text-[36px]">
              {d.home.latest} <span className="font-normal text-white/70">{recent.length}</span>
            </h2>
            <ListingCarousel labels={{ prev: d.home.prev, next: d.home.next }}>
              {recent.map((l) => <ListingCard key={l.number} listing={l} locale={locale} krwPerUsd={settings.krwPerUsd} />)}
            </ListingCarousel>
          </div>
        </section>
      )}
      <section aria-labelledby="all-heading">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:py-16">
          <h2 id="all-heading" className="mb-8 text-[28px] font-semibold tracking-[-0.01em] text-brand sm:text-[36px]">
            {d.home.all} <span className="font-normal text-muted">{visible.length}</span>
          </h2>
          {visible.length === 0 ? (
            <p className="rounded-xl bg-white p-10 text-center text-muted shadow-card">{d.search.noResults}</p>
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
