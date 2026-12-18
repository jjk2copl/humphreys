'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { switchLocalePath, type Locale } from '@/lib/i18n';

/** 같은 페이지의 다른 언어로 이동한다. 검색 조건도 그대로 유지한다. */
export function LanguageToggle({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const href = switchLocalePath(`${pathname}${query ? `?${query}` : ''}`, locale === 'ko' ? 'en' : 'ko');
  return (
    <nav aria-label="Language" className="flex items-center gap-1 text-[13px]">
      <span className={`rounded-lg px-2.5 py-1 ${locale === 'ko' ? 'bg-white/15 font-semibold text-white' : 'text-white/70'}`} aria-current={locale === 'ko' ? 'true' : undefined}>
        {locale === 'ko' ? '한국어' : <Link href={href} hrefLang="ko" className="hover:text-white focus-visible:outline-2 focus-visible:outline-action-on-dark">한국어</Link>}
      </span>
      <span className={`rounded-lg px-2.5 py-1 ${locale === 'en' ? 'bg-white/15 font-semibold text-white' : 'text-white/70'}`} aria-current={locale === 'en' ? 'true' : undefined}>
        {locale === 'en' ? 'English' : <Link href={href} hrefLang="en" className="hover:text-white focus-visible:outline-2 focus-visible:outline-action-on-dark">English</Link>}
      </span>
    </nav>
  );
}
