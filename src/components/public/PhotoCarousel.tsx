'use client';

import { useState } from 'react';

interface Props {
  photos: string[];
  alt: string;
  labels: { prev: string; next: string; noPhoto: string };
}

export function PhotoCarousel({ photos, alt, labels }: Props) {
  const [i, setI] = useState(0);
  const n = photos.length;
  const go = (d: number) => setI((x) => (x + d + n) % n);
  const btn = 'absolute top-1/2 -translate-y-1/2 grid h-11 w-11 place-items-center rounded-full bg-chip text-2xl text-ink backdrop-blur-md transition-transform hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-action active:scale-95';
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-parchment sm:aspect-[16/9]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={n ? photos[i] : '/placeholder.svg'} alt={n ? alt : labels.noPhoto} className="h-full w-full object-cover" />
      {n > 1 && (
        <>
          <button type="button" aria-label={labels.prev} onClick={() => go(-1)} className={`${btn} left-3`}>‹</button>
          <button type="button" aria-label={labels.next} onClick={() => go(1)} className={`${btn} right-3`}>›</button>
          <span className="absolute bottom-3 right-3 rounded-full bg-ink/75 px-3 py-1 text-sm text-white">{i + 1} / {n}</span>
        </>
      )}
    </div>
  );
}
