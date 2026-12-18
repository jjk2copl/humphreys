import { getDictionary, type Locale } from '@/lib/i18n';
import type { SiteSettings } from '@/lib/listings/types';

/** 공인중개사법상 광고에 표시해야 하는 사무소 정보. */
export function Footer({ locale, settings: s }: { locale: Locale; settings: SiteSettings }) {
  const f = getDictionary(locale).footer;
  const rows: [string, string][] = [
    [f.office, s.officeName],
    [f.broker, s.brokerName],
    [f.registrationNumber, s.registrationNumber],
    [f.address, s.officeAddress],
    [f.phone, s.phone],
    [f.email, s.email],
  ];
  return (
    <footer className="mt-20 border-t border-line bg-white">
      <dl className="mx-auto grid max-w-6xl gap-x-8 gap-y-2 px-5 py-8 pb-24 text-sm text-stone sm:grid-cols-2 lg:grid-cols-3">
        {rows.filter(([, v]) => v).map(([k, v]) => (
          <div key={k} className="flex gap-2">
            <dt className="shrink-0 text-stone/80">{k}</dt>
            <dd className="text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </footer>
  );
}
