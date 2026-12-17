import { NextResponse, type NextRequest } from 'next/server';
import { pickLocale } from '@/lib/i18n';
import { refreshSupabaseSession } from '@/lib/auth/refresh';

/**
 * - /admin: Supabase를 쓸 때 로그인 세션을 갱신한다(로그인 확인 자체는 각 페이지와 action이 한다).
 * - 언어가 없는 경로(/, /listings/3 등): /ko 또는 /en으로 보낸다.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return process.env.DATA_BACKEND === 'supabase' ? refreshSupabaseSession(request) : NextResponse.next();
  }
  const url = request.nextUrl.clone();
  url.pathname = `/${pickLocale(request.headers.get('accept-language'))}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url, 307);
}

export const config = {
  matcher: ['/((?!ko(?:/|$)|en(?:/|$)|api|_next|uploads-dev|robots\\.txt|favicon\\.ico|.*\\.[a-zA-Z0-9]+$).*)'],
};
