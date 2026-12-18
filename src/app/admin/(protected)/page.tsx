import Link from 'next/link';
import { loadAdminData } from '@/lib/data/server';
import { formatPrice, listingTitle } from '@/lib/listings/format';
import { toPublicListing } from '@/lib/listings/public';

export const instant = false;
export const metadata = { title: '매물 목록' };

const STATUS = { published: '공개', hidden: '숨김', completed: '거래 완료' } as const;

export default async function AdminHome() {
  const data = await loadAdminData();
  const [listings, settings] = await Promise.all([data.listings.list(), data.settings.get()]);
  const rows = [...listings].sort((a, b) => b.number - a.number);
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">매물 목록</h1>
        <Link href="/admin/listings/new" className="rounded-md bg-action px-5 py-2.5 font-semibold text-white hover:bg-action-dark">새 매물 등록</Link>
      </div>
      <div className="overflow-x-auto rounded-md border border-line bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-parchment text-muted">
            <tr>
              <th className="px-4 py-3">번호</th>
              <th className="px-4 py-3">제목</th>
              <th className="px-4 py-3">가격</th>
              <th className="px-4 py-3">상태</th>
              <th className="px-4 py-3">영어 사이트</th>
              <th className="px-4 py-3">마지막 수정</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((l) => (
              <tr key={l.number}>
                <td className="px-4 py-3 font-semibold">#{l.number}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/listings/${l.number}`} className="text-action hover:underline">{listingTitle(toPublicListing(l), 'ko')}</Link>
                </td>
                <td className="px-4 py-3">{formatPrice(toPublicListing(l), 'ko', settings.krwPerUsd)}</td>
                <td className="px-4 py-3">{STATUS[l.status]}</td>
                <td className="px-4 py-3">{l.showOnEnglish ? '표시' : '-'}</td>
                <td className="px-4 py-3 text-muted">
                  {l.updatedBy}
                  <br />
                  {new Date(l.updatedAt).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
