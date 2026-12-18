'use client';

import { useState } from 'react';
import { uploadPhotoAction } from '@/app/admin/listing-actions';
import { checkPhoto, PHOTO_LIMITS } from '@/lib/listings/photos';

/** 사진 목록을 관리한다. 첫 장이 대표 사진. 목록은 hidden input(photos)으로 폼에 함께 저장된다. */
export function PhotoUploader({ initial, error }: { initial: string[]; error?: string }) {
  const [photos, setPhotos] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setMessage('');
    const room = PHOTO_LIMITS.maxCount - photos.length;
    const list = Array.from(files).slice(0, Math.max(room, 0));
    if (files.length > room) setMessage(`사진은 최대 ${PHOTO_LIMITS.maxCount}장까지 올릴 수 있습니다.`);
    setBusy(true);
    for (const file of list) {
      const problem = checkPhoto(file);
      if (problem) {
        setMessage(`${file.name}: ${problem}`);
        continue;
      }
      const fd = new FormData();
      fd.set('file', file);
      const res = await uploadPhotoAction(fd);
      if ('url' in res) setPhotos((p) => [...p, res.url]);
      else setMessage(`${file.name}: ${res.error}`);
    }
    setBusy(false);
  }

  return (
    <div className="space-y-3">
      {photos.map((p) => <input key={p} type="hidden" name="photos" value={p} />)}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {photos.map((p, i) => (
          <li key={p} className="relative overflow-hidden rounded-md border border-line bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p} alt={`사진 ${i + 1}`} className="aspect-[4/3] w-full object-cover" />
            {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-action px-2 py-0.5 text-xs font-semibold">대표</span>}
            <button type="button" onClick={() => setPhotos((ps) => ps.filter((x) => x !== p))} className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold text-red-700">
              삭제
            </button>
          </li>
        ))}
      </ul>
      <label className="block">
        <span className="mb-1 block text-sm text-muted">사진 추가</span>
        <input type="file" accept={PHOTO_LIMITS.types.join(',')} multiple disabled={busy || photos.length >= PHOTO_LIMITS.maxCount} onChange={(e) => { void onFiles(e.currentTarget.files); e.currentTarget.value = ''; }} className="text-sm" />
      </label>
      <p className="text-sm text-muted">JPG, PNG, WEBP · 한 장에 10MB 이하 · 최대 {PHOTO_LIMITS.maxCount}장 · 첫 장이 대표 사진 · 삭제는 저장할 때 반영됩니다.</p>
      {busy && <p className="text-sm">올리는 중…</p>}
      {(message || error) && <p role="alert" className="text-sm font-semibold text-red-700">{message || error}</p>}
    </div>
  );
}
