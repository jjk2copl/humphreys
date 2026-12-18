'use client';

import { useActionState, useTransition } from 'react';
import { saveSettingsAction, type SettingsState } from '@/app/admin/settings-actions';
import { OHA_RANKS, type SiteSettings } from '@/lib/listings/types';

const input = 'w-full rounded-md border border-line bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-action aria-[invalid=true]:border-red-600';

export function SettingsForm({ settings: s }: { settings: SiteSettings }) {
  const [state, action, saving] = useActionState<SettingsState, FormData>(saveSettingsAction, {});
  const [, startTransition] = useTransition();
  const err = state.errors ?? {};
  const oha = new Map(s.ohaTable.map((r) => [r.rank, r]));

  const text = (name: keyof SiteSettings, label: string, hint?: string) => (
    <div>
      <label htmlFor={`s-${name}`} className="mb-1 block text-sm text-muted">{label}</label>
      <input id={`s-${name}`} name={name} defaultValue={String(s[name] ?? '')} aria-invalid={!!err[name]} className={input} />
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {err[name] && <p className="mt-1 text-sm font-semibold text-red-700">{err[name]}</p>}
    </div>
  );
  const cellValue = (n: number | undefined) => (n ? String(n) : '');
  const section = 'space-y-4 rounded-md border border-line bg-white p-5';

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
      className="space-y-6"
    >
      <section className={section}>
        <h2 className="font-bold">중개사무소 정보</h2>
        <p className="text-sm text-muted">공인중개사법에 따라 사이트 아래쪽과 문의 페이지에 표시됩니다. 공개 전에 모두 채워 주세요.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {text('officeName', '중개사무소 이름')}
          {text('brokerName', '대표 공인중개사 이름')}
          {text('registrationNumber', '중개사무소 등록번호')}
          {text('officeAddress', '중개사무소 소재지')}
          {text('phone', '전화번호')}
          {text('email', '이메일')}
        </div>
      </section>

      <section className={section}>
        <h2 className="font-bold">메신저 문의</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {text('kakaoChannelUrl', '카카오톡 채널 채팅 링크', '한국어 사이트 버튼. 예: https://pf.kakao.com/_xxxx/chat (비우면 버튼이 사라집니다)')}
          {text('whatsappNumber', 'WhatsApp 번호', '영어 사이트 버튼. 국가번호 포함, 예: 82 10 1234 5678 (비우면 버튼이 사라집니다)')}
        </div>
      </section>

      <section className={section}>
        <h2 className="font-bold">달러 환산과 OHA</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {text('krwPerUsd', '환율(1달러 = 몇 원)', '영어 사이트에서 원화 월세를 달러로 바꿀 때 씁니다. 비우면 달러로 바꾸지 않습니다.')}
          {text('ohaMaxDepositKrw', 'OHA 검색 보증금 상한(원)', '보증금이 이보다 큰 매물은 OHA 검색에서 빠집니다.')}
        </div>
        <p className="text-sm text-muted">계급별 OHA 월 한도(달러)입니다. OHA 금액이 바뀌면 여기서 고치세요. 비워 둔 계급은 영어 사이트의 계급 목록에 나오지 않습니다.</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-sm">
            <thead className="text-left text-muted">
              <tr>
                <th className="py-2 pr-3">계급</th>
                <th className="py-2 pr-3">가족 동반 (USD)</th>
                <th className="py-2">단독 (USD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {OHA_RANKS.map((rank) => (
                <tr key={rank}>
                  <th scope="row" className="py-1.5 pr-3 text-left font-semibold">{rank}</th>
                  {(['with', 'without'] as const).map((k) => {
                    const name = `oha.${rank}.${k}`;
                    const row = oha.get(rank);
                    return (
                      <td key={k} className="py-1.5 pr-3">
                        <input
                          name={name}
                          inputMode="numeric"
                          aria-label={`${rank} ${k === 'with' ? '가족 동반' : '단독'} (USD)`}
                          defaultValue={cellValue(k === 'with' ? row?.withDependentsUsd : row?.withoutDependentsUsd)}
                          aria-invalid={!!err[name]}
                          className={input}
                        />
                        {err[name] && <p className="mt-1 text-xs font-semibold text-red-700">{err[name]}</p>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="sticky bottom-0 flex items-center gap-4 border-t border-line bg-parchment/95 py-4">
        <button type="submit" disabled={saving} className="rounded-md bg-action px-8 py-3 font-semibold text-white hover:bg-action-dark disabled:opacity-60">
          {saving ? '저장 중…' : '설정 저장'}
        </button>
        <p role="status" className="font-semibold">
          {state.errors ? <span className="text-red-700">입력 내용을 확인해 주세요.</span> : state.saved ? <span className="text-action">저장했습니다.</span> : null}
        </p>
      </div>
    </form>
  );
}
