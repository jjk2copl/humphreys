'use client';

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

const SLIDE_EVERY_MS = 4_000;

/**
 * 매물 카드를 한 줄에 놓고 옆으로 넘긴다. 넓은 화면 3장, 중간 2장, 휴대폰 1장씩 보인다.
 * 다 들어가면 버튼도 자동 넘김도 없다. 넘칠 때만 4초마다 한 장씩 넘어가고, 끝에 닿으면 처음으로 돌아간다.
 * 마우스를 올리거나 키보드로 카드에 들어가 있으면 멈춘다. '움직임 줄이기'를 켠 방문자에게는 자동으로 넘기지 않는다.
 */
export function ListingCarousel({ children, labels }: { children: ReactNode; labels: { prev: string; next: string } }) {
  const track = useRef<HTMLUListElement>(null);
  const [overflowing, setOverflowing] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const measure = () => {
      const el = track.current;
      setOverflowing(!!el && el.scrollWidth > el.clientWidth + 1);
    };
    measure();
    window.addEventListener('resize', measure);
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMotion = () => setReduceMotion(!!mq?.matches);
    onMotion();
    mq?.addEventListener?.('change', onMotion);
    return () => {
      window.removeEventListener('resize', measure);
      mq?.removeEventListener?.('change', onMotion);
    };
  }, [children]);

  /** 카드 한 장 너비 + 간격만큼. */
  const step = () => {
    const el = track.current!;
    const card = el.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    return (card?.offsetWidth || el.clientWidth / 3) + gap;
  };

  const go = useCallback((dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
    const atStart = el.scrollLeft <= 2;
    if (dir === 1 && atEnd) el.scrollTo({ left: 0, behavior: 'smooth' });
    else if (dir === -1 && atStart) el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
    else el.scrollBy({ left: dir * step(), behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!overflowing || paused || reduceMotion) return;
    const id = setInterval(() => go(1), SLIDE_EVERY_MS);
    return () => clearInterval(id);
  }, [overflowing, paused, reduceMotion, go]);

  const button =
    'absolute top-[35%] z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-white/95 text-xl text-ink shadow-sm hover:border-pine hover:text-pine focus-visible:outline-2 focus-visible:outline-pine';

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <ul ref={track} className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {Children.map(children, (child) => (
          <li className="w-full shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]">{child}</li>
        ))}
      </ul>
      {overflowing && (
        <>
          <button type="button" aria-label={labels.prev} onClick={() => go(-1)} className={`${button} -left-3`}>‹</button>
          <button type="button" aria-label={labels.next} onClick={() => go(1)} className={`${button} -right-3`}>›</button>
        </>
      )}
    </div>
  );
}
