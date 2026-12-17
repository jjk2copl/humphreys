import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDictionary, isLocale } from '@/lib/i18n';
import { loadData } from '@/lib/data/server';

export const instant = false;

export async function generateMetadata({ params }: PageProps<'/[locale]/contact'>): Promise<Metadata> {
  const { locale } = await params;
  return { title: getDictionary(isLocale(locale) ? locale : 'en').contact.title };
}

export default async function ContactPage({ params }: PageProps<'/[locale]/contact'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDictionary(locale);
  const s = await (await loadData()).settings.get();
  const messenger = locale === 'ko' ? s.kakaoChannelUrl : s.whatsappNumber ? `https://wa.me/${s.whatsappNumber}` : '';
  const item = 'flex items-center justify-between gap-4 rounded-md border border-line bg-white px-5 py-4 hover:border-pine focus-visible:outline-2 focus-visible:outline-pine';

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-5 py-10">
      <h1 className="text-2xl font-bold">{d.contact.title}</h1>
      <p className="text-stone">{d.contact.intro}</p>
      <div className="space-y-3">
        {messenger && (
          <a href={messenger} target="_blank" rel="noopener" className={item}>
            <span className="font-semibold">{d.contact.messenger}</span>
            <span className="text-stone">{locale === 'ko' ? 'KakaoTalk' : `+${s.whatsappNumber}`}</span>
          </a>
        )}
        {s.phone && (
          <a href={`tel:${s.phone}`} className={item}>
            <span className="font-semibold">{d.contact.phone}</span>
            <span className="text-stone">{s.phone}</span>
          </a>
        )}
        {s.email && (
          <a href={`mailto:${s.email}`} className={item}>
            <span className="font-semibold">{d.contact.email}</span>
            <span className="text-stone">{s.email}</span>
          </a>
        )}
      </div>
      <dl className="space-y-1 rounded-md bg-white p-5 text-sm">
        {([[d.footer.office, s.officeName], [d.footer.broker, s.brokerName], [d.footer.registrationNumber, s.registrationNumber], [d.footer.address, s.officeAddress]] as const)
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="flex gap-3">
              <dt className="w-32 shrink-0 text-stone">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
      </dl>
    </main>
  );
}
