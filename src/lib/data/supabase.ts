import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import type { SiteSettings } from '@/lib/listings/types';
import type { DataBackend } from './types';
import { listingToRow, PHOTO_BUCKET, photoPathFromUrl, rowToListing } from './supabase-mapping';

const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

/** 운영용 저장소. 서버에서만 쓴다(service role 키). */
export function createSupabaseBackend(opts: { url: string; serviceRoleKey: string }): DataBackend {
  const db = createClient(opts.url, opts.serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const fail = (what: string, e: { message: string } | null) => {
    if (e) throw new Error(`${what}: ${e.message}`);
  };

  return {
    listings: {
      async list() {
        const { data, error } = await db.from('listings').select('*').order('number');
        fail('list listings', error);
        return (data ?? []).map(rowToListing);
      },
      async getByNumber(n) {
        const { data, error } = await db.from('listings').select('*').eq('number', n).maybeSingle();
        fail('get listing', error);
        return data ? rowToListing(data) : null;
      },
      async create(input, by) {
        const { data, error } = await db.from('listings').insert({ ...listingToRow(input), updated_by: by }).select('*').single();
        fail('create listing', error);
        return rowToListing(data);
      },
      async update(n, input, by) {
        const { data, error } = await db
          .from('listings')
          .update({ ...listingToRow(input), updated_by: by, updated_at: new Date().toISOString() })
          .eq('number', n)
          .select('*')
          .maybeSingle();
        fail('update listing', error);
        if (!data) throw new Error(`Listing ${n} not found`);
        return rowToListing(data);
      },
    },
    settings: {
      async get() {
        const { data, error } = await db.from('settings').select('data').eq('id', 1).single();
        fail('get settings', error);
        if (!data) throw new Error("settings row missing: run supabase/migrations/0001_init.sql");
        return data.data as SiteSettings;
      },
      async update(s) {
        const { error } = await db.from('settings').upsert({ id: 1, data: s });
        fail('update settings', error);
      },
    },
    photos: {
      async upload(file) {
        const path = `${randomUUID()}.${EXT[file.type] ?? 'bin'}`;
        const { error } = await db.storage.from(PHOTO_BUCKET).upload(path, file, { contentType: file.type, upsert: false });
        fail('upload photo', error);
        return db.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
      },
      async remove(url) {
        const path = photoPathFromUrl(url);
        if (!path) return;
        const { error } = await db.storage.from(PHOTO_BUCKET).remove([path]);
        fail('remove photo', error);
      },
    },
  };
}
