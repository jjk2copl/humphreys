import Link from 'next/link';
import { Suspense } from 'react';
import { getDictionary, type Locale } from '@/lib/i18n';
import { LanguageToggle } from './LanguageToggle';

export function Header({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
        <Link href={`/${locale}`} className="mr-auto text-lg font-bold text-pine">
          {dict.site.name}
        </Link>
        <Suspense>
          <LanguageToggle locale={locale} />
        </Suspense>
      </div>
    </header>
  );
}
