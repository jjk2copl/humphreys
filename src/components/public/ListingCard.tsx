import Link from 'next/link';
import { getDictionary, type Locale } from '@/lib/i18n';
import { formatPrice, listingTitle, roomsBathsText } from '@/lib/listings/format';
import type { PublicListing } from '@/lib/listings/types';

export function ListingCard({ listing: l, locale, krwPerUsd }: { listing: PublicListing; locale: Locale; krwPerUsd: number | null }) {
  const dict = getDictionary(locale);
  const title = listingTitle(l, locale);
  const cover = l.photos[0] ?? '/placeholder.svg';
  const details = [roomsBathsText(l, locale), locale === 'ko' ? l.neighborhoodKo : l.neighborhoodEn].filter(Boolean).join(' · ');
  return (
    <Link
      href={`/${locale}/listings/${l.number}`}
      data-testid="listing-card"
      className="group block overflow-hidden rounded-md border border-line bg-white outline-offset-2 transition-colors duration-200 hover:border-pine hover:bg-pine focus-visible:border-pine focus-visible:bg-pine focus-visible:outline-2 focus-visible:outline-pine"
    >
      <div className="relative aspect-[4/3] bg-line">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cover} alt={l.photos[0] ? title : dict.listing.noPhoto} loading="lazy" className="h-full w-full object-cover" />
      </div>
      <div className="space-y-1 p-4">
        <p className="text-xl font-bold text-ink transition-colors duration-200 group-hover:text-white group-focus-visible:text-white">{formatPrice(l, locale, krwPerUsd)}</p>
        <p className="line-clamp-2 text-ink transition-colors duration-200 group-hover:text-white group-focus-visible:text-white">{title}</p>
        <p className="flex justify-between gap-3 text-sm text-stone transition-colors duration-200 group-hover:text-white/80 group-focus-visible:text-white/80">
          <span>{details}</span>
          <span>#{l.number}</span>
        </p>
      </div>
    </Link>
  );
}
