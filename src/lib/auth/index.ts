import { cookies } from 'next/headers';
import { connection } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { checkLocalCredentials, isAllowedAdmin, SESSION_MAX_AGE_SECONDS, signSession, verifySession } from './session';

const COOKIE = 'admin_session';
const backend = () => process.env.DATA_BACKEND ?? 'local';
const secret = () => process.env.SESSION_SECRET ?? '';
const adminEmails = () => process.env.ADMIN_EMAILS ?? '';

/** 로그인 쿠키를 다루는 Supabase 클라이언트(anon 키). */
async function supabaseAuth() {
  const store = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !anon) throw new Error('NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is not set');
  return createServerClient(url, anon, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // 서버 컴포넌트에서는 쿠키를 쓸 수 없다. 로그인/로그아웃 action에서만 실제로 쓴다.
        }
      },
    },
  });
}

/** 로그인한 관리자. 없으면 null. 모든 관리자 페이지와 server action에서 확인한다. */
export async function getAdmin(): Promise<{ email: string } | null> {
  await connection(); // 현재 시각(Date.now)으로 만료를 확인하므로 요청 시점에 실행한다
  if (backend() === 'supabase') {
    const { data } = await (await supabaseAuth()).auth.getUser();
    const email = data.user?.email ?? '';
    return isAllowedAdmin(email, adminEmails()) ? { email: email.toLowerCase() } : null;
  }
  const token = (await cookies()).get(COOKIE)?.value;
  const email = token ? verifySession(token, secret()) : null;
  return email ? { email } : null;
}

export async function signIn(email: string, password: string): Promise<boolean> {
  if (backend() === 'supabase') {
    if (!isAllowedAdmin(email, adminEmails())) return false;
    const sb = await supabaseAuth();
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    return !error;
  }
  if (!secret() || !checkLocalCredentials(email, password, process.env.ADMIN_ACCOUNTS ?? '')) return false;
  (await cookies()).set(COOKIE, signSession(email.trim().toLowerCase(), secret()), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return true;
}

export async function signOut(): Promise<void> {
  if (backend() === 'supabase') {
    await (await supabaseAuth()).auth.signOut();
    return;
  }
  (await cookies()).delete(COOKIE);
}
