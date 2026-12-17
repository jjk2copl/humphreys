export const PHOTO_LIMITS = {
  maxCount: 15,
  maxBytes: 10 * 1024 * 1024,
  types: ['image/jpeg', 'image/png', 'image/webp'],
} as const;

/** 올릴 수 있는 사진이면 null, 아니면 한국어 오류 문구. */
export function checkPhoto(file: { type: string; size: number }): string | null {
  if (!(PHOTO_LIMITS.types as readonly string[]).includes(file.type)) return 'JPG, PNG, WEBP 사진만 올릴 수 있습니다.';
  if (file.size <= 0) return '빈 파일입니다.';
  if (file.size > PHOTO_LIMITS.maxBytes) return '사진은 한 장에 10MB 이하여야 합니다.';
  return null;
}
