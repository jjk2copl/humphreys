import Link from 'next/link';
import { Suspense } from 'react';
import { getDictionary, type Locale } from '@/lib/i18n';
import { LanguageToggle } from './LanguageToggle';

export function Header({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  return (
    <header className="relative z-10 bg-white shadow-nav">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 sm:h-[72px]">
        <Link href={`/${locale}`} className="mr-auto text-[20px] font-bold tracking-[-0.01em] text-brand outline-offset-4 focus-visible:outline-2 focus-visible:outline-action">
          {dict.site.name}
        </Link>
        <Suspense>
          <LanguageToggle locale={locale} />
        </Suspense>
      </div>
    </header>
  );
}
