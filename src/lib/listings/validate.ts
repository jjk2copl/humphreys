import {
  BUILDING_TYPES, DEAL_TYPES, DIRECTIONS, LISTING_STATUSES, OPTION_KEYS,
  type DealType, type ListingInput, type OptionKey,
} from './types';

type Errors = Partial<Record<keyof ListingInput, string>>;
export type ParseResult<T, E> = { ok: true; value: T } | { ok: false; errors: E };

export function defaultShowOnEnglish(d: DealType): boolean {
  return d === 'monthly';
}

const MSG = {
  required: '필수 항목입니다',
  number: '숫자를 입력하세요',
  integer: '정수를 입력하세요',
  nonNegative: '0 이상이어야 합니다',
  date: 'YYYY-MM-DD 형식으로 입력하세요',
  choice: '목록에서 고르세요',
  englishRequired: '영어 사이트에 표시하려면 영어 내용이 필요합니다',
};

/** 폼 문자열을 읽는 작은 도우미. 오류는 errors에 모은다. */
export function makeReader<K extends string>(fd: FormData, errors: Partial<Record<K, string>>) {
  const str = (k: K) => String(fd.get(k) ?? '').trim();
  const text = (k: K, required = true) => {
    const v = str(k);
    if (required && !v) errors[k] = MSG.required;
    return v;
  };
  const number = (k: K, o: { required?: boolean; integer?: boolean; min?: number } = {}): number | null => {
    const raw = str(k).replace(/,/g, '');
    if (!raw) {
      if (o.required !== false) errors[k] = MSG.required;
      return null;
    }
    const n = Number(raw);
    if (!Number.isFinite(n)) errors[k] = MSG.number;
    else if (o.integer && !Number.isInteger(n)) errors[k] = MSG.integer;
    else if (o.min !== undefined && n < o.min) errors[k] = MSG.nonNegative;
    else return n;
    return null;
  };
  const choice = <T extends string>(k: K, list: readonly T[]): T => {
    const v = str(k);
    if (!(list as readonly string[]).includes(v)) errors[k] = MSG.choice;
    return v as T;
  };
  const date = (k: K, required = true) => {
    const v = str(k);
    if (!v) {
      if (required) errors[k] = MSG.required;
      return '';
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) errors[k] = MSG.date;
    return v;
  };
  return { str, text, number, choice, date };
}

const NN = { integer: true, min: 0 };

export function parseListingForm(fd: FormData): ParseResult<ListingInput, Errors> {
  const errors: Errors = {};
  const r = makeReader<keyof ListingInput>(fd, errors);
  const dealType = r.choice('dealType', DEAL_TYPES);
  const showOnEnglish = ['on', 'true'].includes(r.str('showOnEnglish'));
  const isMonthly = dealType === 'monthly';

  const options = fd.getAll('options').map(String);
  if (options.some((o) => !(OPTION_KEYS as readonly string[]).includes(o))) errors.options = MSG.choice;

  const value: ListingInput = {
    dealType,
    status: r.choice('status', LISTING_STATUSES),
    showOnEnglish,
    depositKrw: r.number('depositKrw', NN) ?? 0,
    monthlyRentKrw: isMonthly ? r.number('monthlyRentKrw', NN) : null,
    monthlyRentUsd: isMonthly ? r.number('monthlyRentUsd', { ...NN, required: false }) : null,
    priceKrw: isMonthly ? null : r.number('priceKrw', NN),
    maintenanceFeeKrw: r.number('maintenanceFeeKrw', NN) ?? 0,
    exclusiveAreaM2: r.number('exclusiveAreaM2', { min: 0 }) ?? 0,
    supplyAreaM2: r.number('supplyAreaM2', { min: 0, required: false }),
    rooms: r.number('rooms', NN) ?? 0,
    bathrooms: r.number('bathrooms', NN) ?? 0,
    floor: r.number('floor', { integer: true }) ?? 0,
    totalFloors: r.number('totalFloors', { integer: true, min: 1 }) ?? 0,
    buildingType: r.choice('buildingType', BUILDING_TYPES),
    approvalDate: r.date('approvalDate'),
    direction: r.choice('direction', DIRECTIONS),
    parkingSpaces: r.number('parkingSpaces', NN) ?? 0,
    neighborhoodKo: r.text('neighborhoodKo'),
    neighborhoodEn: r.text('neighborhoodEn', showOnEnglish),
    exactAddress: r.text('exactAddress'),
    lat: r.number('lat') ?? 0,
    lng: r.number('lng') ?? 0,
    nearestGate: r.text('nearestGate'),
    minutesToGate: r.number('minutesToGate', NN) ?? 0,
    availableFrom: r.date('availableFrom', false),
    options: options as OptionKey[],
    photos: fd.getAll('photos').map(String).filter(Boolean),
    titleKo: r.text('titleKo'),
    titleEn: r.text('titleEn', showOnEnglish),
    descriptionKo: r.text('descriptionKo'),
    descriptionEn: r.text('descriptionEn', showOnEnglish),
  };
  if (showOnEnglish) {
    for (const k of ['titleEn', 'descriptionEn', 'neighborhoodEn'] as const) if (errors[k]) errors[k] = MSG.englishRequired;
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}
