import { NextResponse, type NextRequest } from 'next/server';
import { pickLocale } from '@/lib/i18n';

/** 언어가 없는 경로(/, /listings/3 등)를 /ko 또는 /en으로 보낸다. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const url = request.nextUrl.clone();
  url.pathname = `/${pickLocale(request.headers.get('accept-language'))}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url, 307);
}

export const config = {
  matcher: ['/((?!ko(?:/|$)|en(?:/|$)|admin|api|_next|uploads-dev|robots\\.txt|favicon\\.ico|.*\\.[a-zA-Z0-9]+$).*)'],
};
