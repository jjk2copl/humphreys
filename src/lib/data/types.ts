import type { Listing, ListingInput, SiteSettings } from '@/lib/listings/types';

export interface ListingRepository {
  list(): Promise<Listing[]>;
  getByNumber(n: number): Promise<Listing | null>;
  create(input: ListingInput, by: string): Promise<Listing>;
  /** 없는 번호면 throw */
  update(n: number, input: ListingInput, by: string): Promise<Listing>;
}

export interface SettingsRepository {
  get(): Promise<SiteSettings>;
  update(s: SiteSettings): Promise<void>;
}

export interface PhotoStorage {
  /** 공개 URL을 돌려준다 */
  upload(file: File): Promise<string>;
  remove(url: string): Promise<void>;
}

export interface DataBackend {
  listings: ListingRepository;
  settings: SettingsRepository;
  photos: PhotoStorage;
}
