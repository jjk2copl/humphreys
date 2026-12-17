import { redirect } from 'next/navigation';
import { getAdmin } from '@/lib/auth';
import { LoginForm } from './LoginForm';

export const instant = false;
export const metadata = { title: '로그인' };

export default async function LoginPage() {
  if (await getAdmin()) redirect('/admin');
  return (
    <main className="mx-auto mt-24 max-w-sm rounded-md border border-line bg-white p-8">
      <h1 className="mb-6 text-xl font-bold">매물 관리 로그인</h1>
      <LoginForm />
    </main>
  );
}
