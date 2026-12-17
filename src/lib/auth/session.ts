import { createHmac, timingSafeEqual } from 'node:crypto';

const MAX_AGE_MS = 14 * 86_400_000;
export const SESSION_MAX_AGE_SECONDS = MAX_AGE_MS / 1000;

const sign = (payload: string, secret: string) => createHmac('sha256', secret).update(payload).digest('base64url');

/** 'email|발급시각|서명' 형태의 세션 값을 만든다. */
export function signSession(email: string, secret: string, now = Date.now()): string {
  const payload = `${email}|${now}`;
  return `${payload}|${sign(payload, secret)}`;
}

/** 올바르고 만료되지 않은 세션이면 이메일, 아니면 null. */
export function verifySession(token: string, secret: string, now = Date.now()): string | null {
  if (!secret) return null;
  const parts = token.split('|');
  if (parts.length !== 3) return null;
  const [email, iatRaw, sig] = parts;
  const iat = Number(iatRaw);
  if (!email || !sig || !Number.isFinite(iat) || iatRaw === '') return null;
  const expected = Buffer.from(sign(`${email}|${iatRaw}`, secret));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  if (now - iat > MAX_AGE_MS || iat - now > 60_000) return null;
  return email;
}

/** ADMIN_ACCOUNTS="email:password,email:password" 형식에서 계정을 확인한다(local 백엔드 전용). */
export function checkLocalCredentials(email: string, password: string, accountsEnv: string): boolean {
  if (!password) return false;
  const e = email.trim().toLowerCase();
  return accountsEnv
    .split(',')
    .map((pair) => pair.trim())
    .filter(Boolean)
    .some((pair) => {
      const i = pair.indexOf(':');
      if (i < 0) return false;
      const a = Buffer.from(pair.slice(i + 1));
      const b = Buffer.from(password);
      return pair.slice(0, i).trim().toLowerCase() === e && a.length === b.length && timingSafeEqual(a, b);
    });
}

/** ADMIN_EMAILS(쉼표 구분)에 있는 이메일만 관리자로 인정한다(supabase 백엔드). */
export function isAllowedAdmin(email: string, adminEmailsEnv: string): boolean {
  const e = email.trim().toLowerCase();
  return !!e && adminEmailsEnv.split(',').map((x) => x.trim().toLowerCase()).includes(e);
}
