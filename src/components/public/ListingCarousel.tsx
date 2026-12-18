'use client';

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';

/** 자동으로 한 장 넘기는 간격과, 한 장이 옆으로 미끄러지는 시간. */
export const SLIDE_EVERY_MS = 4_000;
export const SLIDE_MS = 500;

/**
 * 매물 카드를 한 줄에 놓고 한쪽 방향(오른쪽 → 왼쪽)으로만 흘려 보낸다.
 * 넓은 화면 3장, 중간 2장, 휴대폰 1장씩 보인다. 맨 앞 카드가 왼쪽으로 빠지면 줄 맨 뒤로 붙어서
 * 마지막 카드 다음에 첫 카드가 이어 나온다(되감기 없음).
 * 다 들어가면 움직이지 않고 버튼도 없다. 마우스를 올리거나 키보드로 카드에 들어가 있으면 멈추고,
 * '움직임 줄이기'를 켠 방문자에게는 자동으로 넘기지 않는다(버튼과 밀기는 된다).
 */
export function ListingCarousel({ children, labels }: { children: ReactNode; labels: { prev: string; next: string } }) {
  const cards = Children.toArray(children);
  const n = cards.length;
  const frame = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const touchX = useRef<number | null>(null);
  const [rot, setRot] = useState(0);
  const [overflowing, setOverflowing] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const measure = () => {
      const el = frame.current;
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
  }, [n]);

  useEffect(() => () => clearTimeout(timer.current), []);

  /** 카드 한 장 너비 + 간격. */
  const step = () => {
    const el = track.current!;
    const card = el.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    return (card?.offsetWidth || el.clientWidth / 3) + gap;
  };
  const place = (px: number, animate: boolean) => {
    const el = track.current!;
    el.style.transition = animate ? `transform ${SLIDE_MS}ms ease` : 'none';
    el.style.transform = px ? `translateX(${px}px)` : '';
  };

  const go = useCallback(
    (dir: 1 | -1) => {
      if (busy.current || !track.current || n < 2) return;
      const turn = (r: number) => (r + dir + n) % n;
      if (reduceMotion) {
        setRot(turn);
        return;
      }
      busy.current = true;
      if (dir === 1) {
        // 왼쪽으로 한 칸 미끄러진 뒤, 빠져나간 첫 카드를 맨 뒤로 옮기고 위치를 제자리로.
        place(-step(), true);
        timer.current = setTimeout(() => {
          flushSync(() => setRot(turn));
          place(0, false);
          busy.current = false;
        }, SLIDE_MS);
      } else {
        // 마지막 카드를 맨 앞으로 옮겨 왼쪽 밖에 둔 뒤, 오른쪽으로 한 칸 미끄러져 들어오게.
        flushSync(() => setRot(turn));
        place(-step(), false);
        void track.current.offsetWidth;
        place(0, true);
        timer.current = setTimeout(() => {
          place(0, false);
          busy.current = false;
        }, SLIDE_MS);
      }
    },
    [n, reduceMotion],
  );

  useEffect(() => {
    if (!overflowing || paused || reduceMotion) return;
    const id = setInterval(() => go(1), SLIDE_EVERY_MS);
    return () => clearInterval(id);
  }, [overflowing, paused, reduceMotion, go]);

  const r = n ? rot % n : 0;
  const ordered = [...cards.slice(r), ...cards.slice(0, r)];
  const button =
    'absolute top-[35%] z-10 -translate-y-1/2 grid h-11 w-11 place-items-center rounded-full bg-chip text-2xl text-ink backdrop-blur-md transition-transform hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-action active:scale-95';

  return (
    <div className="relative">
      <div
        ref={frame}
        className="touch-pan-y overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onTouchStart={(e) => {
          touchX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const start = touchX.current;
          const end = e.changedTouches[0]?.clientX;
          touchX.current = null;
          if (start == null || end == null || !overflowing) return;
          if (end - start < -40) go(1);
          else if (end - start > 40) go(-1);
        }}
      >
        <ul ref={track} className="flex gap-5 pb-1">
          {ordered.map((child, i) => (
            <li key={(child as { key?: string }).key ?? i} className="w-full shrink-0 sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]">
              {child}
            </li>
          ))}
        </ul>
      </div>
      {overflowing && (
        <>
          <button type="button" aria-label={labels.prev} onClick={() => go(-1)} className={`${button} -left-3`}>‹</button>
          <button type="button" aria-label={labels.next} onClick={() => go(1)} className={`${button} -right-3`}>›</button>
        </>
      )}
    </div>
  );
}
