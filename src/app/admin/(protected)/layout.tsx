import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdmin } from '@/lib/auth';
import { logoutAction } from '../actions';

export const instant = false;

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login');
  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
          <Link href="/admin" className="mr-auto font-bold text-pine">매물 관리</Link>
          <nav className="flex gap-5 text-sm">
            <Link href="/admin" className="hover:text-pine">매물 목록</Link>
            <Link href="/admin/settings" className="hover:text-pine">설정</Link>
            <a href="/ko" target="_blank" rel="noopener" className="hover:text-pine">사이트 보기</a>
          </nav>
          <span className="text-sm text-stone">{admin.email}</span>
          <form action={logoutAction}>
            <button className="rounded-md border border-line px-3 py-1.5 text-sm hover:border-pine">로그아웃</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8">{children}</main>
    </>
  );
}
