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
    <nav aria-label="Language" className="flex items-center gap-2 text-[14px] font-semibold">
      <span className={`rounded-full border px-4 py-1.5 ${locale === 'ko' ? 'border-black bg-black text-white' : 'border-ink text-ink'}`} aria-current={locale === 'ko' ? 'true' : undefined}>
        {locale === 'ko' ? '한국어' : <Link href={href} hrefLang="ko" className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-action">한국어</Link>}
      </span>
      <span className={`rounded-full border px-4 py-1.5 ${locale === 'en' ? 'border-black bg-black text-white' : 'border-ink text-ink'}`} aria-current={locale === 'en' ? 'true' : undefined}>
        {locale === 'en' ? 'English' : <Link href={href} hrefLang="en" className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-action">English</Link>}
      </span>
    </nav>
  );
}
