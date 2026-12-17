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
    <nav aria-label="Language" className="flex overflow-hidden rounded-full border border-line text-sm font-semibold">
      <span className={`px-3 py-1.5 ${locale === 'ko' ? 'bg-ink text-white' : 'text-stone'}`} aria-current={locale === 'ko' ? 'true' : undefined}>
        {locale === 'ko' ? '한국어' : <Link href={href} hrefLang="ko" className="hover:text-ink">한국어</Link>}
      </span>
      <span className={`px-3 py-1.5 ${locale === 'en' ? 'bg-ink text-white' : 'text-stone'}`} aria-current={locale === 'en' ? 'true' : undefined}>
        {locale === 'en' ? 'English' : <Link href={href} hrefLang="en" className="hover:text-ink">English</Link>}
      </span>
    </nav>
  );
}
