import { parseSettingsForm } from '@/lib/listings/validate';
import { OHA_RANKS } from '@/lib/listings/types';
import { settingsForm } from '../fixtures';

test('valid form parses; table has every rank', () => {
  const r = parseSettingsForm(settingsForm());
  expect(r.ok).toBe(true);
  if (!r.ok) return;
  expect(r.value).toMatchObject({ officeName: '사무소', krwPerUsd: 1400, ohaMaxDepositKrw: 5_000_000, whatsappNumber: '821012345678' });
  expect(r.value.ohaTable.map((x) => x.rank)).toEqual([...OHA_RANKS]);
});

test('parseSettingsForm: empty rate → null, blank OHA cells → 0, commas ok', () => {
  const r = parseSettingsForm(settingsForm({ krwPerUsd: '', ohaMaxDepositKrw: '5,000,000', 'oha.E-5.with': '1,200', 'oha.E-5.without': '' }));
  expect(r.ok && r.value.krwPerUsd).toBeNull();
  expect(r.ok && r.value.ohaMaxDepositKrw).toBe(5_000_000);
  expect(r.ok && r.value.ohaTable.find((x) => x.rank === 'E-5')).toEqual({ rank: 'E-5', withDependentsUsd: 1200, withoutDependentsUsd: 0 });
});

test('bad OHA cell, zero/negative rate are errors', () => {
  const a = parseSettingsForm(settingsForm({ 'oha.E-5.with': 'abc' }));
  expect(!a.ok && a.errors['oha.E-5.with']).toBeTruthy();
  const b = parseSettingsForm(settingsForm({ krwPerUsd: '0' }));
  expect(!b.ok && b.errors.krwPerUsd).toBeTruthy();
});

test('whatsappNumber keeps digits only and rejects too-short', () => {
  const r = parseSettingsForm(settingsForm({ whatsappNumber: '+82 10-1234-5678' }));
  expect(r.ok && r.value.whatsappNumber).toBe('821012345678');
  const bad = parseSettingsForm(settingsForm({ whatsappNumber: '123' }));
  expect(!bad.ok && bad.errors.whatsappNumber).toBeTruthy();
  expect(parseSettingsForm(settingsForm({ whatsappNumber: '' })).ok).toBe(true);
});

test('kakaoChannelUrl must start with https://', () => {
  const r = parseSettingsForm(settingsForm({ kakaoChannelUrl: 'pf.kakao.com/x' }));
  expect(!r.ok && r.errors.kakaoChannelUrl).toBeTruthy();
  expect(parseSettingsForm(settingsForm({ kakaoChannelUrl: '' })).ok).toBe(true);
});

test('email must look like an email when given', () => {
  expect(parseSettingsForm(settingsForm({ email: 'nope' })).ok).toBe(false);
  expect(parseSettingsForm(settingsForm({ email: '' })).ok).toBe(true);
});
