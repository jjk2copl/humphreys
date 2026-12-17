import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createLocalBackend } from '@/lib/data/local';
import type { DataBackend } from '@/lib/data/types';
import { makeListing, makeSettings } from '../fixtures';
import type { ListingInput } from '@/lib/listings/types';

let dir: string;
let b: DataBackend;
const opts = () => ({ dataFile: path.join(dir, 'store.json'), uploadDir: path.join(dir, 'uploads'), publicPrefix: '/uploads-dev/t' });
const input = (): ListingInput => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { number, createdAt, updatedAt, updatedBy, ...rest } = makeListing();
  return rest;
};

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hb-'));
  b = createLocalBackend(opts());
});
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

test('seeds on first use', async () => {
  const ls = await b.listings.list();
  expect(ls.length).toBe(8);
  expect(ls.every((l) => l.exactAddress.startsWith('(샘플) 정확한 주소'))).toBe(true);
});

test('create assigns next number and records author', async () => {
  const l = await b.listings.create(input(), 'a@test.com');
  expect(l.number).toBe(9);
  expect(l.updatedBy).toBe('a@test.com');
  expect(l.createdAt).toBe(l.updatedAt);
});

test('update changes fields and updatedBy, keeps number/createdAt', async () => {
  const before = await b.listings.getByNumber(1);
  const after = await b.listings.update(1, { ...input(), titleKo: '바뀜' }, 'b@test.com');
  expect(after).toMatchObject({ number: 1, titleKo: '바뀜', updatedBy: 'b@test.com', createdAt: before!.createdAt });
  expect((await b.listings.getByNumber(1))!.titleKo).toBe('바뀜');
});

test('update unknown number throws', async () => {
  await expect(b.listings.update(999, input(), 'a@test.com')).rejects.toThrow();
});

test('getByNumber unknown → null', async () => expect(await b.listings.getByNumber(999)).toBeNull());

test('persists across instances', async () => {
  const l = await b.listings.create(input(), 'a@test.com');
  const again = createLocalBackend(opts());
  expect((await again.listings.getByNumber(l.number))?.titleKo).toBe(l.titleKo);
});

test('concurrent creates get distinct numbers', async () => {
  const ls = await Promise.all([1, 2, 3].map(() => b.listings.create(input(), 'a@test.com')));
  expect(new Set(ls.map((l) => l.number)).size).toBe(3);
});

test('photo upload writes file and returns public URL; remove deletes it', async () => {
  const url = await b.photos.upload(new File([new Uint8Array([1, 2, 3])], 'a.jpg', { type: 'image/jpeg' }));
  expect(url).toMatch(/^\/uploads-dev\/t\/[\w-]+\.jpg$/);
  const file = path.join(dir, 'uploads', path.basename(url));
  expect(fs.existsSync(file)).toBe(true);
  await b.photos.remove(url);
  expect(fs.existsSync(file)).toBe(false);
});

test('settings roundtrip', async () => {
  const s = makeSettings({ officeName: '바뀐 사무소', krwPerUsd: null });
  await b.settings.update(s);
  expect(await createLocalBackend(opts()).settings.get()).toEqual(s);
});
