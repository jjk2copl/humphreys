import { fmt, getDictionary, type Locale } from '@/lib/i18n';
import type { SearchCriteria } from '@/lib/listings/search';
import { DEAL_TYPES } from '@/lib/listings/types';

interface Props {
  locale: Locale;
  criteria: SearchCriteria;
  neighborhoods: string[];
  ranks: string[];
}

const field = 'h-11 w-full rounded-full border border-line bg-white px-5 text-[16px] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action';

/** GET 폼이라 검색 조건이 URL에 남는다(공유, 뒤로 가기, 언어 전환 시 유지). */
export function SearchForm({ locale, criteria: c, neighborhoods, ranks }: Props) {
  const d = getDictionary(locale);
  const showOha = locale === 'en' && ranks.length > 0;
  return (
    <form action={`/${locale}/listings`} method="get" className="space-y-5 rounded-xl bg-white p-6 shadow-card">
      {showOha && (
        <fieldset className="space-y-3 rounded-xl bg-mint/60 p-5">
          <legend className="sr-only">{d.oha.title}</legend>
          <p className="font-semibold">{d.oha.title}</p>
          <div className="flex flex-wrap items-end gap-4">
            <label className="block w-full max-w-xs text-sm">
              <span className="mb-1 block text-muted">{d.oha.rank}</span>
              <select name="rank" defaultValue={c.rank ?? ''} className={field}>
                <option value="">{d.search.any}</option>
                {ranks.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-2 pb-2 text-sm">
              <input type="checkbox" name="family" value="1" defaultChecked={c.withDependents} className="h-5 w-5 accent-action" />
              {d.oha.withDependents}
            </label>
          </div>
          <p className="text-sm text-muted">{d.oha.help}</p>
        </fieldset>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="block text-sm">
          <span className="mb-1 block text-muted">{d.search.dealType}</span>
          <select name="deal" defaultValue={c.dealType ?? ''} className={field}>
            <option value="">{d.search.any}</option>
            {DEAL_TYPES.map((t) => <option key={t} value={t}>{d.dealTypes[t]}</option>)}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-muted">{d.search.neighborhood}</span>
          <select name="area" defaultValue={c.neighborhood ?? ''} className={field}>
            <option value="">{d.search.any}</option>
            {neighborhoods.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-muted">{d.search.rooms}</span>
          <select name="rooms" defaultValue={c.minRooms?.toString() ?? ''} className={field}>
            <option value="">{d.search.any}</option>
            {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{fmt(d.search.roomsAtLeast, { n })}</option>)}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-muted">{d.search.minPrice}</span>
          <input name="min" inputMode="numeric" defaultValue={c.minPrice ?? ''} className={field} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-muted">{d.search.maxPrice}</span>
          <input name="max" inputMode="numeric" defaultValue={c.maxPrice ?? ''} className={field} />
        </label>
      </div>
      <div className="flex gap-3">
        <button type="submit" className="rounded-full bg-action px-6 py-2.5 text-[16px] font-semibold text-white transition-transform duration-200 hover:bg-action-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action active:scale-95">
          {d.search.submit}
        </button>
        <a href={`/${locale}/listings`} className="rounded-full border border-action px-6 py-2.5 text-[16px] font-semibold text-action transition-transform duration-200 active:scale-95">{d.search.reset}</a>
      </div>
    </form>
  );
}
