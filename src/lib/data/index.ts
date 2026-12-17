import path from 'node:path';
import type { DataBackend } from './types';
import { createLocalBackend } from './local';

let backend: DataBackend | undefined;

/** DATA_BACKEND(local|supabase)에 맞는 저장소. 기본은 local. */
export function getData(): DataBackend {
  if (backend) return backend;
  const kind = process.env.DATA_BACKEND ?? 'local';
  if (kind === 'local') {
    const dir = process.env.LOCAL_DATA_DIR || '.data/dev';
    const name = path.basename(dir);
    backend = createLocalBackend({
      dataFile: path.join(dir, 'store.json'),
      uploadDir: path.join('public', 'uploads-dev', name),
      publicPrefix: `/uploads-dev/${name}`,
    });
    return backend;
  }
  throw new Error(`DATA_BACKEND=${kind} is not supported yet`);
}
