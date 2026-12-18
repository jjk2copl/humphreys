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
      className="group flex h-full flex-col rounded-[18px] border border-line/70 bg-white p-4 text-ink outline-offset-2 focus-visible:outline-2 focus-visible:outline-action"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-parchment">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cover} alt={l.photos[0] ? title : dict.listing.noPhoto} loading="lazy" className="h-full w-full object-cover" />
      </div>
      <div className="flex flex-1 flex-col gap-1 px-1 pt-4">
        <p className="text-[21px] font-semibold leading-tight tracking-[-0.01em]">{formatPrice(l, locale, krwPerUsd)}</p>
        <p className="line-clamp-2 text-[17px] group-hover:text-action">{title}</p>
        <p className="mt-auto flex justify-between gap-3 pt-1 text-[14px] text-muted">
          <span>{details}</span>
          <span>#{l.number}</span>
        </p>
      </div>
    </Link>
  );
}
