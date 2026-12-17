import type { Listing, PublicListing } from './types';

const round3 = (n: number | null) => (n == null ? null : Math.round(n * 1000) / 1000);

/** 공개 페이지에 넘겨도 되는 형태로 바꾼다. 작성자를 빼고 좌표를 약 100m 단위로 흐린다. */
export function toPublicListing(l: Listing): PublicListing {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { updatedBy, ...rest } = l;
  return { ...rest, lat: round3(l.lat), lng: round3(l.lng) };
}
