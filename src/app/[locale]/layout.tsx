import '../globals.css';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { IBM_Plex_Sans_KR } from 'next/font/google';
import { notFound } from 'next/navigation';
import { LOCALES, getDictionary, isLocale, isSitePublic, type Locale } from '@/lib/i18n';
import { loadData } from '@/lib/data/server';
import { Header } from '@/components/public/Header';
import { Footer } from '@/components/public/Footer';
import { MessengerButton } from '@/components/public/MessengerButton';

const plex = IBM_Plex_Sans_KR({ weight: ['400', '500', '600', '700'], subsets: ['latin'], variable: '--font-plex', display: 'swap' });

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : 'en');
  return {
    title: { default: dict.site.name, template: `%s | ${dict.site.name}` },
    description: dict.site.tagline,
    robots: isSitePublic() ? undefined : { index: false, follow: false },
  };
}

async function SiteFrame({ locale }: { locale: Locale }) {
  const settings = await (await loadData()).settings.get();
  return (
    <>
      <Footer locale={locale} settings={settings} />
      <MessengerButton locale={locale} settings={settings} />
    </>
  );
}

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} className={plex.variable}>
      <body className="flex min-h-screen flex-col bg-rice text-ink antialiased">
        <Header locale={locale} />
        <div className="flex-1">
          <Suspense>{children}</Suspense>
        </div>
        <Suspense>
          <SiteFrame locale={locale} />
        </Suspense>
      </body>
    </html>
  );
}
