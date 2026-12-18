'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getDictionary } from '@/lib/i18n';

/** not-found 화면은 params를 받지 못하므로 주소에서 언어를 읽는다. */
export function NotFoundView() {
  const locale = usePathname().startsWith('/ko') ? 'ko' : 'en';
  const d = getDictionary(locale);
  return (
    <main className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.01em] text-brand sm:text-[40px]">{d.notFound.title}</h1>
      <Link href={`/${locale}/listings`} className="mt-8 inline-block rounded-full bg-action px-6 py-2.5 text-[16px] font-semibold text-white transition-transform duration-200 hover:bg-action-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action active:scale-95">
        {d.notFound.back}
      </Link>
    </main>
  );
}
