import { getDictionary, isLocale } from '@/lib/i18n';

export default async function Home({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : 'en');
  return <main className="p-8"><h1 className="text-2xl font-bold">{dict.home.heroTitle}</h1></main>;
}
