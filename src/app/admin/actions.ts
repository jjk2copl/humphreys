'use server';

import { redirect } from 'next/navigation';
import { getAdmin, signIn, signOut } from '@/lib/auth';

export type FormState = { error?: string };

export async function loginAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const ok = await signIn(String(fd.get('email') ?? ''), String(fd.get('password') ?? ''));
  if (!ok) return { error: '이메일 또는 비밀번호가 맞지 않습니다.' };
  redirect('/admin');
}

export async function logoutAction(): Promise<void> {
  await signOut();
  redirect('/admin/login');
}

/** 관리자 server action의 첫 줄에서 부른다. layout의 보호는 action에 적용되지 않는다. */
export async function requireAdmin(): Promise<{ email: string }> {
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}
