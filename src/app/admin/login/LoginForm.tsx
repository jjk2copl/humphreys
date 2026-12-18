'use client';

import { useActionState } from 'react';
import { loginAction, type FormState } from '../actions';

const field = 'w-full rounded-md border border-line bg-white px-3 py-2.5 focus-visible:outline-2 focus-visible:outline-action';

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(loginAction, {});
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="mb-1 block text-sm text-muted">이메일</span>
        <input name="email" type="email" autoComplete="username" required className={field} />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm text-muted">비밀번호</span>
        <input name="password" type="password" autoComplete="current-password" required className={field} />
      </label>
      {state.error && <p role="alert" className="text-sm font-semibold text-red-700">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-md bg-action py-3 font-semibold text-white hover:bg-action-dark disabled:opacity-60">
        로그인
      </button>
    </form>
  );
}
