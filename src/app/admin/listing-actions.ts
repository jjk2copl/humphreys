'use server';

import { redirect } from 'next/navigation';
import { getData } from '@/lib/data';
import { parseListingForm } from '@/lib/listings/validate';
import { checkPhoto, PHOTO_LIMITS } from '@/lib/listings/photos';
import type { ListingInput } from '@/lib/listings/types';
import { translateKoToEn, TranslationUnavailableError } from '@/lib/translate';
import { requireAdmin } from '@/lib/auth/require';

export type SaveState = { errors?: Partial<Record<keyof ListingInput, string>>; formError?: string };

export async function saveListingAction(_prev: SaveState, fd: FormData): Promise<SaveState> {
  const admin = await requireAdmin();
  const parsed = parseListingForm(fd);
  if (!parsed.ok) return { errors: parsed.errors, formError: '입력 내용을 확인해 주세요.' };
  if (parsed.value.photos.length > PHOTO_LIMITS.maxCount) return { errors: { photos: `사진은 최대 ${PHOTO_LIMITS.maxCount}장까지 올릴 수 있습니다.` }, formError: '입력 내용을 확인해 주세요.' };

  const { listings, photos } = getData();
  const raw = String(fd.get('number') ?? '');
  if (raw) {
    const n = Number(raw);
    const old = await listings.getByNumber(n);
    if (!old) return { formError: '매물을 찾을 수 없습니다.' };
    await listings.update(n, parsed.value, admin.email);
    const removed = old.photos.filter((p) => !parsed.value.photos.includes(p));
    await Promise.all(removed.map((p) => photos.remove(p).catch(() => undefined)));
  } else {
    await listings.create(parsed.value, admin.email);
  }
  redirect('/admin');
}

export async function translateAction(texts: string[]): Promise<{ ok: true; texts: string[] } | { ok: false; error: string }> {
  await requireAdmin();
  try {
    return { ok: true, texts: await translateKoToEn(texts.map(String)) };
  } catch (e) {
    if (e instanceof TranslationUnavailableError) return { ok: false, error: '자동 번역을 사용할 수 없습니다. 영어를 직접 입력하세요.' };
    throw e;
  }
}

export async function uploadPhotoAction(fd: FormData): Promise<{ url: string } | { error: string }> {
  await requireAdmin();
  const file = fd.get('file');
  if (!(file instanceof File)) return { error: '사진 파일이 없습니다.' };
  const problem = checkPhoto(file);
  if (problem) return { error: problem };
  return { url: await getData().photos.upload(file) };
}
