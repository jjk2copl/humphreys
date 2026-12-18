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
      <h1 className="text-2xl font-bold">{d.notFound.title}</h1>
      <Link href={`/${locale}/listings`} className="mt-6 inline-block rounded-md bg-pine px-6 py-3 font-semibold text-white hover:bg-pine-dark">
        {d.notFound.back}
      </Link>
    </main>
  );
}
