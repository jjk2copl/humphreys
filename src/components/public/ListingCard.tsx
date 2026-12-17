import Link from 'next/link';
import { fmt, getDictionary, type Locale } from '@/lib/i18n';
import { formatPrice } from '@/lib/listings/format';
import type { PublicListing } from '@/lib/listings/types';

export function ListingCard({ listing: l, locale, krwPerUsd }: { listing: PublicListing; locale: Locale; krwPerUsd: number | null }) {
  const dict = getDictionary(locale);
  const title = locale === 'ko' ? l.titleKo : l.titleEn;
  const cover = l.photos[0] ?? '/placeholder.svg';
  return (
    <Link
      href={`/${locale}/listings/${l.number}`}
      data-testid="listing-card"
      className="group block overflow-hidden rounded-md border border-line bg-white outline-offset-2 focus-visible:outline-2 focus-visible:outline-pine"
    >
      <div className="relative aspect-[4/3] bg-line">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cover} alt={l.photos[0] ? title : dict.listing.noPhoto} loading="lazy" className="h-full w-full object-cover" />
        <span className="absolute left-3 top-3 rounded-full bg-straw px-3 py-1 text-sm font-semibold text-ink">
          {fmt(dict.listing.gateValue, { gate: l.nearestGate, n: l.minutesToGate })}
        </span>
      </div>
      <div className="space-y-1 p-4">
        <p className="text-xl font-bold text-ink">{formatPrice(l, locale, krwPerUsd)}</p>
        <p className="line-clamp-2 text-ink group-hover:underline">{title}</p>
        <p className="flex justify-between text-sm text-stone">
          <span>{fmt(dict.listing.roomsBathsValue, { rooms: l.rooms, baths: l.bathrooms })} · {locale === 'ko' ? l.neighborhoodKo : l.neighborhoodEn}</span>
          <span>#{l.number}</span>
        </p>
      </div>
    </Link>
  );
}
