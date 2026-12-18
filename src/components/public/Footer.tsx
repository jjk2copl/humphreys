import { getDictionary, type Locale } from '@/lib/i18n';
import type { SiteSettings } from '@/lib/listings/types';

/** 공인중개사법상 광고에 표시해야 하는 사무소 정보. */
export function Footer({ locale, settings: s }: { locale: Locale; settings: SiteSettings }) {
  const f = getDictionary(locale).footer;
  // 세 번째 값이 있으면 누를 수 있는 링크(전화 걸기, 메일 쓰기). 별도 문의 페이지가 없어서 여기서 바로 연락한다.
  const rows: [string, string, string?][] = [
    [f.office, s.officeName],
    [f.broker, s.brokerName],
    [f.registrationNumber, s.registrationNumber],
    [f.address, s.officeAddress],
    [f.phone, s.phone, `tel:${s.phone}`],
    [f.email, s.email, `mailto:${s.email}`],
  ];
  return (
    <footer className="mt-20 border-t border-line bg-white">
      <dl className="mx-auto grid max-w-6xl gap-x-8 gap-y-2 px-5 py-8 pb-24 text-sm text-stone sm:grid-cols-2 lg:grid-cols-3">
        {rows.filter(([, v]) => v).map(([k, v, href]) => (
          <div key={k} className="flex gap-2">
            <dt className="shrink-0 text-stone/80">{k}</dt>
            <dd className="text-ink">
              {href ? <a href={href} className="underline decoration-line underline-offset-2 hover:text-pine">{v}</a> : v}
            </dd>
          </div>
        ))}
      </dl>
    </footer>
  );
}
