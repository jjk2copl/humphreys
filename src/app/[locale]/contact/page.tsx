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
  const item = 'flex items-center justify-between gap-4 rounded-xl bg-white px-6 py-5 shadow-card transition-transform duration-200 hover:text-action active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-action';

  return (
    <main className="mx-auto max-w-2xl space-y-8 px-5 pt-12 pb-20">
      <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.01em] text-brand sm:text-[40px]">{d.contact.title}</h1>
      <p className="text-[19px] text-muted">{d.contact.intro}</p>
      <div className="space-y-3">
        {messenger && (
          <a href={messenger} target="_blank" rel="noopener" className={item}>
            <span className="font-semibold">{d.contact.messenger}</span>
            <span className="text-muted">{locale === 'ko' ? 'KakaoTalk' : `+${s.whatsappNumber}`}</span>
          </a>
        )}
        {s.phone && (
          <a href={`tel:${s.phone}`} className={item}>
            <span className="font-semibold">{d.contact.phone}</span>
            <span className="text-muted">{s.phone}</span>
          </a>
        )}
        {s.email && (
          <a href={`mailto:${s.email}`} className={item}>
            <span className="font-semibold">{d.contact.email}</span>
            <span className="text-muted">{s.email}</span>
          </a>
        )}
      </div>
      <dl className="space-y-1 rounded-xl bg-ceramic p-6 text-[14px]">
        {([[d.footer.office, s.officeName], [d.footer.broker, s.brokerName], [d.footer.registrationNumber, s.registrationNumber], [d.footer.address, s.officeAddress]] as const)
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="flex gap-3">
              <dt className="w-32 shrink-0 text-muted">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
      </dl>
    </main>
  );
}
