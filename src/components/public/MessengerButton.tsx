import { getDictionary, type Locale } from '@/lib/i18n';
import type { SiteSettings } from '@/lib/listings/types';

/** 한국어 화면은 카카오톡, 영어 화면은 WhatsApp. 오른쪽 아래에 떠 있다. */
export function MessengerButton({ locale, settings }: { locale: Locale; settings: SiteSettings }) {
  const dict = getDictionary(locale);
  const href = locale === 'ko'
    ? settings.kakaoChannelUrl
    : settings.whatsappNumber ? `https://wa.me/${settings.whatsappNumber}` : '';
  if (!href) return null;
  const isKakao = locale === 'ko';
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className={`fixed bottom-5 right-5 z-[1000] flex items-center gap-2 rounded-full px-5 py-3 text-[16px] font-semibold shadow-float transition-transform duration-200 active:scale-95 outline-offset-4 focus-visible:outline-2 focus-visible:outline-ink ${
        isKakao ? 'bg-[#FEE500] text-[#191919]' : 'bg-[#25D366] text-white'
      }`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-current">
        <path d="M12 3C6.5 3 2 6.6 2 11c0 2.8 1.8 5.3 4.6 6.7L5.6 21l4-2.6c.8.1 1.6.2 2.4.2 5.5 0 10-3.6 10-8S17.5 3 12 3z" />
      </svg>
      {isKakao ? dict.messenger.kakao : dict.messenger.whatsapp}
    </a>
  );
}
