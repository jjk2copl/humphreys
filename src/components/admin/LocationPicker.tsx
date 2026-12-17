'use client';

import dynamic from 'next/dynamic';

const Inner = dynamic(() => import('./LocationPickerInner'), { ssr: false, loading: () => <div className="h-full w-full animate-pulse bg-line" /> });

/** 지도를 클릭해서 정확한 위치를 고른다(관리자 전용, 공개 화면에는 흐린 위치만 나간다). */
export function LocationPicker(props: { lat: number | null; lng: number | null; onPick: (lat: number, lng: number) => void }) {
  return <Inner {...props} />;
}
