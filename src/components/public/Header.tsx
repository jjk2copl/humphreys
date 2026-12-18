import Link from 'next/link';
import { Suspense } from 'react';
import { getDictionary, type Locale } from '@/lib/i18n';
import { LanguageToggle } from './LanguageToggle';

export function Header({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  return (
    <header className="bg-black text-white">
      <div className="mx-auto flex h-12 max-w-6xl items-center gap-6 px-5">
        <Link href={`/${locale}`} className="mr-auto text-[15px] font-semibold tracking-tight text-white outline-offset-4 focus-visible:outline-2 focus-visible:outline-action-on-dark">
          {dict.site.name}
        </Link>
        <Suspense>
          <LanguageToggle locale={locale} />
        </Suspense>
      </div>
    </header>
  );
}
