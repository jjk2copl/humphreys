import { signSession, verifySession, checkLocalCredentials } from '@/lib/auth/session';

test('session roundtrip and tamper', () => {
  const t = signSession('a@test.com', 'k', 0);
  expect(verifySession(t, 'k', 1000)).toBe('a@test.com');
  expect(verifySession(t, 'other', 1000)).toBeNull();
  expect(verifySession(t.replace('a@', 'b@'), 'k', 1000)).toBeNull();
  expect(verifySession(t, 'k', 15 * 86_400_000)).toBeNull();
});

test('garbage tokens are rejected', () => {
  for (const t of ['', 'abc', 'a|b|c', '||', 'a@test.com|0|']) expect(verifySession(t, 'k', 0)).toBeNull();
});

test('empty secret never verifies', () => {
  expect(verifySession(signSession('a@test.com', '', 0), '', 0)).toBeNull();
});

test('checkLocalCredentials', () => {
  const env = 'a@test.com:pw,b@test.com:pw2';
  expect(checkLocalCredentials('a@test.com', 'pw', env)).toBe(true);
  expect(checkLocalCredentials('A@Test.com ', 'pw', env)).toBe(true);
  expect(checkLocalCredentials('a@test.com', 'pw2', env)).toBe(false);
  expect(checkLocalCredentials('a@test.com', '', env)).toBe(false);
  expect(checkLocalCredentials('a@test.com', 'pw', '')).toBe(false);
  expect(checkLocalCredentials('c@test.com', 'pw', env)).toBe(false);
});

test('isAllowedAdmin', async () => {
  const { isAllowedAdmin } = await import('@/lib/auth/session');
  expect(isAllowedAdmin('A@Test.com', 'a@test.com, b@test.com')).toBe(true);
  expect(isAllowedAdmin('c@test.com', 'a@test.com,b@test.com')).toBe(false);
  expect(isAllowedAdmin('a@test.com', '')).toBe(false);
  expect(isAllowedAdmin('', 'a@test.com')).toBe(false);
});
