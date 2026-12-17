// 실제 Supabase 프로젝트에 대한 통합 테스트. SUPABASE_TEST_URL과 SUPABASE_TEST_SERVICE_ROLE_KEY가 있을 때만 실행된다.
// 운영 DB가 아닌 테스트용 프로젝트에서 돌리기를 권장한다. 만든 데이터는 끝날 때 지운다.
import { createClient } from '@supabase/supabase-js';
import { createSupabaseBackend } from '@/lib/data/supabase';
import type { ListingInput } from '@/lib/listings/types';
import { makeListing } from '../unit/fixtures';

const url = process.env.SUPABASE_TEST_URL;
const key = process.env.SUPABASE_TEST_SERVICE_ROLE_KEY;
const run = url && key ? describe : describe.skip;

run('supabase backend', () => {
  let b: ReturnType<typeof createSupabaseBackend>;
  beforeAll(() => {
    b = createSupabaseBackend({ url: url!, serviceRoleKey: key! });
  });
  const created: number[] = [];
  const input = (): ListingInput => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { number, createdAt, updatedAt, updatedBy, ...rest } = makeListing({ titleKo: '__test__ 매물' });
    return rest;
  };

  afterAll(async () => {
    if (created.length) await createClient(url!, key!).from('listings').delete().in('number', created);
  });

  test('create assigns increasing numbers and records author', async () => {
    const a = await b.listings.create(input(), 'a@test.com');
    const c = await b.listings.create(input(), 'a@test.com');
    created.push(a.number, c.number);
    expect(c.number).toBeGreaterThan(a.number);
    expect(a.updatedBy).toBe('a@test.com');
    expect(a).toMatchObject({ ...input() });
  });

  test('update changes fields and updatedBy, keeps createdAt', async () => {
    const l = await b.listings.create(input(), 'a@test.com');
    created.push(l.number);
    const u = await b.listings.update(l.number, { ...input(), titleKo: '__test__ 바뀜' }, 'b@test.com');
    expect(u).toMatchObject({ number: l.number, titleKo: '__test__ 바뀜', updatedBy: 'b@test.com', createdAt: l.createdAt });
    expect((await b.listings.getByNumber(l.number))?.titleKo).toBe('__test__ 바뀜');
  });

  test('update unknown number throws; get unknown → null', async () => {
    await expect(b.listings.update(999_999_999, input(), 'a@test.com')).rejects.toThrow();
    expect(await b.listings.getByNumber(999_999_999)).toBeNull();
  });

  test('photo upload returns public URL; remove deletes it', async () => {
    const photoUrl = await b.photos.upload(new File([new Uint8Array([255, 216, 255])], 'a.jpg', { type: 'image/jpeg' }));
    expect(photoUrl).toMatch(/\/storage\/v1\/object\/public\/listing-photos\/.+\.jpg$/);
    expect((await fetch(photoUrl)).status).toBe(200);
    await b.photos.remove(photoUrl);
    expect((await fetch(photoUrl, { cache: 'no-store' })).status).not.toBe(200);
  });

  test('settings roundtrip', async () => {
    const before = await b.settings.get();
    await b.settings.update({ ...before, officeName: '__test__' });
    expect((await b.settings.get()).officeName).toBe('__test__');
    await b.settings.update(before);
  });
});
