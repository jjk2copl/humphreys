import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { proxy, config } from '@/proxy';

// Supabase 클라이언트 대신: getUser()가 불리면 토큰이 갱신된 것처럼 새 쿠키를 setAll로 넘긴다.
const { getUser } = vi.hoisted(() => ({ getUser: vi.fn() }));
vi.mock('@supabase/ssr', () => ({
  createServerClient: (_url: string, _key: string, opts: { cookies: { setAll: (l: unknown[], h?: Record<string, string>) => void } }) => ({
    auth: {
      getUser: async () => {
        getUser();
        opts.cookies.setAll([{ name: 'sb-test-auth-token', value: 'refreshed', options: { path: '/' } }], {
          'Cache-Control': 'private, no-cache, no-store, must-revalidate, max-age=0',
        });
        return { data: { user: null }, error: null };
      },
    },
  }),
}));

/** Next의 matcher 문자열을 경로 전체에 대한 정규식으로 본다. */
const matches = (path: string) => config.matcher.some((m) => new RegExp(`^${m}$`).test(path));

describe('proxy', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'anon');
    getUser.mockClear();
  });
  afterEach(() => vi.unstubAllEnvs());

  it('runs for admin pages so the session can be refreshed', () => {
    expect(matches('/admin')).toBe(true);
    expect(matches('/admin/listings/3')).toBe(true);
    expect(matches('/ko/listings')).toBe(false);
    expect(matches('/_next/static/x.js')).toBe(false);
  });

  it('on supabase, refreshes the admin session and writes the new cookie to the response', async () => {
    vi.stubEnv('DATA_BACKEND', 'supabase');
    const res = await proxy(new NextRequest('http://localhost/admin/listings/3'));
    expect(getUser).toHaveBeenCalledOnce();
    expect(res.headers.get('location')).toBeNull();
    expect(res.cookies.get('sb-test-auth-token')?.value).toBe('refreshed');
  });

  it('on local backend, lets admin requests through untouched', async () => {
    vi.stubEnv('DATA_BACKEND', 'local');
    const res = await proxy(new NextRequest('http://localhost/admin'));
    expect(getUser).not.toHaveBeenCalled();
    expect(res.headers.get('location')).toBeNull();
  });

  it('still sends paths without a locale to /ko or /en', async () => {
    const res = await proxy(new NextRequest('http://localhost/listings/3', { headers: { 'accept-language': 'ko-KR' } }));
    expect(res.status).toBe(307);
    expect(new URL(res.headers.get('location')!).pathname).toBe('/ko/listings/3');
  });
});
