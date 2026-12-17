import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import type { Listing, SiteSettings } from '@/lib/listings/types';
import type { DataBackend } from './types';
import { sampleListings, sampleSettings } from './seed';

interface Store {
  listings: Listing[];
  settings: SiteSettings;
}

const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

/** 개발·테스트용 저장소. JSON 파일 하나와 사진 폴더를 쓴다. */
export function createLocalBackend(opts: { dataFile: string; uploadDir: string; publicPrefix: string }): DataBackend {
  let queue: Promise<unknown> = Promise.resolve();
  /** 읽기-수정-쓰기를 한 번에 하나씩 실행한다. */
  const serial = <T>(fn: () => Promise<T>): Promise<T> => {
    const next = queue.then(fn, fn);
    queue = next.catch(() => undefined);
    return next;
  };

  async function read(): Promise<Store> {
    try {
      return JSON.parse(await fs.readFile(opts.dataFile, 'utf8')) as Store;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
      const store = { listings: sampleListings(), settings: sampleSettings() };
      await write(store);
      return store;
    }
  }

  async function write(store: Store) {
    await fs.mkdir(path.dirname(opts.dataFile), { recursive: true });
    const tmp = `${opts.dataFile}.${randomUUID()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(store, null, 2));
    await fs.rename(tmp, opts.dataFile);
  }

  return {
    listings: {
      list: () => serial(async () => (await read()).listings),
      getByNumber: (n) => serial(async () => (await read()).listings.find((l) => l.number === n) ?? null),
      create: (input, by) =>
        serial(async () => {
          const store = await read();
          const now = new Date().toISOString();
          const number = Math.max(0, ...store.listings.map((l) => l.number)) + 1;
          const listing: Listing = { ...input, number, createdAt: now, updatedAt: now, updatedBy: by };
          store.listings.push(listing);
          await write(store);
          return listing;
        }),
      update: (n, input, by) =>
        serial(async () => {
          const store = await read();
          const i = store.listings.findIndex((l) => l.number === n);
          if (i < 0) throw new Error(`Listing ${n} not found`);
          const old = store.listings[i];
          const listing: Listing = { ...input, number: n, createdAt: old.createdAt, updatedAt: new Date().toISOString(), updatedBy: by };
          store.listings[i] = listing;
          await write(store);
          return listing;
        }),
    },
    settings: {
      get: () => serial(async () => (await read()).settings),
      update: (s) =>
        serial(async () => {
          const store = await read();
          await write({ ...store, settings: s });
        }),
    },
    photos: {
      async upload(file) {
        const ext = EXT[file.type] ?? (path.extname(file.name).slice(1).toLowerCase() || 'bin');
        const name = `${randomUUID()}.${ext}`;
        await fs.mkdir(opts.uploadDir, { recursive: true });
        await fs.writeFile(path.join(opts.uploadDir, name), Buffer.from(await file.arrayBuffer()));
        return `${opts.publicPrefix}/${name}`;
      },
      async remove(url) {
        if (!url.startsWith(`${opts.publicPrefix}/`)) return;
        await fs.rm(path.join(opts.uploadDir, path.basename(url)), { force: true });
      },
    },
  };
}
