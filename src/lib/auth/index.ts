import { cookies } from 'next/headers';
import { connection } from 'next/server';
import { checkLocalCredentials, SESSION_MAX_AGE_SECONDS, signSession, verifySession } from './session';

const COOKIE = 'admin_session';
const backend = () => process.env.DATA_BACKEND ?? 'local';
const secret = () => process.env.SESSION_SECRET ?? '';

/** 로그인한 관리자. 없으면 null. 모든 관리자 페이지와 server action에서 확인한다. */
export async function getAdmin(): Promise<{ email: string } | null> {
  if (backend() !== 'local') throw new Error('not implemented');
  await connection(); // 현재 시각(Date.now)으로 만료를 확인하므로 요청 시점에 실행한다
  const token = (await cookies()).get(COOKIE)?.value;
  const email = token ? verifySession(token, secret()) : null;
  return email ? { email } : null;
}

export async function signIn(email: string, password: string): Promise<boolean> {
  if (backend() !== 'local') throw new Error('not implemented');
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
  (await cookies()).delete(COOKIE);
}
