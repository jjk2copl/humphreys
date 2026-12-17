'use server';

import { redirect } from 'next/navigation';
import { signIn, signOut } from '@/lib/auth';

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
