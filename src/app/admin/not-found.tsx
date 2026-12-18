import Link from 'next/link';

export default function AdminNotFound() {
  return (
    <main className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="text-2xl font-bold">페이지를 찾을 수 없습니다</h1>
      <Link href="/admin" className="mt-6 inline-block rounded-md bg-action px-6 py-3 font-semibold text-white hover:bg-action-dark">매물 목록으로</Link>
    </main>
  );
}
