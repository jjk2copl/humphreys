import Link from 'next/link';
import { notFound } from 'next/navigation';
import { loadAdminData } from '@/lib/data/server';
import { ListingForm } from '@/components/admin/ListingForm';

export const instant = false;
export const metadata = { title: '매물 수정' };

export default async function EditListingPage({ params }: PageProps<'/admin/listings/[number]'>) {
  const { number } = await params;
  if (!/^\d+$/.test(number)) notFound();
  const listing = await (await loadAdminData()).listings.getByNumber(Number(number));
  if (!listing) notFound();
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-2xl font-bold">매물 #{listing.number} 수정</h1>
        <Link href={`/ko/listings/${listing.number}`} target="_blank" className="text-action hover:underline">사이트에서 보기</Link>
      </div>
      <p className="text-sm text-muted">마지막 수정: {listing.updatedBy} · {new Date(listing.updatedAt).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })}</p>
      <ListingForm listing={listing} />
    </div>
  );
}
