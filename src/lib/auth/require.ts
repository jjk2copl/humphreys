import { redirect } from 'next/navigation';
import { getAdmin } from './index';

/**
 * 로그인한 관리자가 아니면 로그인 화면으로 보낸다.
 * 관리자 페이지와 server action은 데이터를 읽기 전에 반드시 이것을 부른다.
 * layout의 확인만으로는 부족하다: layout이 redirect해도 page는 따로 렌더되어 응답 본문에 실릴 수 있다.
 */
export async function requireAdmin(): Promise<{ email: string }> {
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}
