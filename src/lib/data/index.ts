import path from 'node:path';
import type { DataBackend } from './types';
import { createLocalBackend } from './local';
import { createSupabaseBackend } from './supabase';

let backend: DataBackend | undefined;

function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is not set`);
  return v;
}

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
  } else if (kind === 'supabase') {
    backend = createSupabaseBackend({ url: required('NEXT_PUBLIC_SUPABASE_URL'), serviceRoleKey: required('SUPABASE_SECRET_KEY') });
  } else {
    throw new Error(`Unknown DATA_BACKEND=${kind}`);
  }
  return backend;
}
