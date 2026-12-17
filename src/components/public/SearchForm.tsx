import { fmt, getDictionary, type Locale } from '@/lib/i18n';
import type { SearchCriteria } from '@/lib/listings/search';
import { DEAL_TYPES } from '@/lib/listings/types';

interface Props {
  locale: Locale;
  criteria: SearchCriteria;
  neighborhoods: string[];
  ranks: string[];
}

const field = 'w-full rounded-md border border-line bg-white px-3 py-2 text-ink focus-visible:outline-2 focus-visible:outline-pine';

/** GET 폼이라 검색 조건이 URL에 남는다(공유, 뒤로 가기, 언어 전환 시 유지). */
export function SearchForm({ locale, criteria: c, neighborhoods, ranks }: Props) {
  const d = getDictionary(locale);
  const showOha = locale === 'en' && ranks.length > 0;
  return (
    <form action={`/${locale}/listings`} method="get" className="space-y-4 rounded-md border border-line bg-white p-5">
      {showOha && (
        <fieldset className="space-y-3 rounded-md bg-straw/20 p-4">
          <legend className="sr-only">{d.oha.title}</legend>
          <p className="font-semibold">{d.oha.title}</p>
          <div className="flex flex-wrap items-end gap-4">
            <label className="block w-full max-w-xs text-sm">
              <span className="mb-1 block text-stone">{d.oha.rank}</span>
              <select name="rank" defaultValue={c.rank ?? ''} className={field}>
                <option value="">{d.search.any}</option>
                {ranks.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-2 pb-2 text-sm">
              <input type="checkbox" name="family" value="1" defaultChecked={c.withDependents} className="h-5 w-5 accent-pine" />
              {d.oha.withDependents}
            </label>
          </div>
          <p className="text-sm text-stone">{d.oha.help}</p>
        </fieldset>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="block text-sm">
          <span className="mb-1 block text-stone">{d.search.dealType}</span>
          <select name="deal" defaultValue={c.dealType ?? ''} className={field}>
            <option value="">{d.search.any}</option>
            {DEAL_TYPES.map((t) => <option key={t} value={t}>{d.dealTypes[t]}</option>)}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-stone">{d.search.neighborhood}</span>
          <select name="area" defaultValue={c.neighborhood ?? ''} className={field}>
            <option value="">{d.search.any}</option>
            {neighborhoods.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-stone">{d.search.rooms}</span>
          <select name="rooms" defaultValue={c.minRooms?.toString() ?? ''} className={field}>
            <option value="">{d.search.any}</option>
            {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{fmt(d.search.roomsAtLeast, { n })}</option>)}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-stone">{d.search.gateMinutes}</span>
          <select name="gate" defaultValue={c.maxMinutesToGate?.toString() ?? ''} className={field}>
            <option value="">{d.search.any}</option>
            {[5, 10, 15, 20, 30].map((n) => <option key={n} value={n}>{fmt(d.search.gateMinutesWithin, { n })}</option>)}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-stone">{d.search.minPrice}</span>
          <input name="min" inputMode="numeric" defaultValue={c.minPrice ?? ''} className={field} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-stone">{d.search.maxPrice}</span>
          <input name="max" inputMode="numeric" defaultValue={c.maxPrice ?? ''} className={field} />
        </label>
      </div>
      <div className="flex gap-3">
        <button type="submit" className="rounded-md bg-pine px-6 py-2.5 font-semibold text-white hover:bg-pine-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine">
          {d.search.submit}
        </button>
        <a href={`/${locale}/listings`} className="rounded-md px-4 py-2.5 text-stone hover:text-ink">{d.search.reset}</a>
      </div>
    </form>
  );
}
