'use client';

import dynamic from 'next/dynamic';

export interface MapPoint {
  number: number;
  lat: number;
  lng: number;
  label: string;
  href: string;
}

const Inner = dynamic(() => import('./ListingMapInner'), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-line" />,
});

/** 대략적인 위치(반경 300m 원)로 매물을 보여 주는 지도. 클릭하면 상세로 이동한다. */
export function ListingMap({ points, zoom }: { points: MapPoint[]; zoom?: number }) {
  return <Inner points={points} zoom={zoom} />;
}
