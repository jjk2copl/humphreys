import {
  BUILDING_TYPES, DEAL_TYPES, LISTING_STATUSES,
  OHA_RANKS, type DealType, type ListingInput, type SiteSettings,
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
  choice: '목록에서 고르세요',
  latLngPair: '위도와 경도를 둘 다 입력하거나 둘 다 비우세요',
  englishOnly: '영어 사이트에도 보이는 칸이라 영어로 입력하세요',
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
  return { str, text, number, choice };
}

const NN = { integer: true, min: 0 };
const OPT = { required: false } as const;
const HANGUL = /[\u3131-\u318E\uAC00-\uD7A3]/;

/** 매물 폼을 읽는다. 필수 항목은 없고, 입력한 값이 형식에 맞지 않을 때만 오류다. */
export function parseListingForm(fd: FormData): ParseResult<ListingInput, Errors> {
  const errors: Errors = {};
  const r = makeReader<keyof ListingInput>(fd, errors);
  const dealType = r.choice('dealType', DEAL_TYPES);
  const showOnEnglish = ['on', 'true'].includes(r.str('showOnEnglish'));
  const isMonthly = dealType === 'monthly';
  const optText = (k: keyof ListingInput) => r.text(k, false);

  const value: ListingInput = {
    dealType,
    status: r.choice('status', LISTING_STATUSES),
    showOnEnglish,
    depositKrw: r.number('depositKrw', { ...NN, ...OPT }),
    monthlyRentKrw: isMonthly ? r.number('monthlyRentKrw', { ...NN, ...OPT }) : null,
    monthlyRentUsd: isMonthly ? r.number('monthlyRentUsd', { ...NN, ...OPT }) : null,
    priceKrw: isMonthly ? null : r.number('priceKrw', { ...NN, ...OPT }),
    maintenanceFeeKrw: r.number('maintenanceFeeKrw', { ...NN, ...OPT }),
    exclusiveAreaM2: r.number('exclusiveAreaM2', { min: 0, ...OPT }),
    rooms: r.number('rooms', { ...NN, ...OPT }),
    bathrooms: r.number('bathrooms', { ...NN, ...OPT }),
    buildingType: r.choice('buildingType', BUILDING_TYPES),
    neighborhoodKo: optText('neighborhoodKo'),
    neighborhoodEn: optText('neighborhoodEn'),
    lat: r.number('lat', OPT),
    lng: r.number('lng', OPT),
    photos: fd.getAll('photos').map(String).filter(Boolean),
    titleKo: optText('titleKo'),
    titleEn: optText('titleEn'),
    descriptionKo: optText('descriptionKo'),
    descriptionEn: optText('descriptionEn'),
  };
  if (!errors.lat && !errors.lng && (value.lat == null) !== (value.lng == null)) {
    errors[value.lat == null ? 'lat' : 'lng'] = MSG.latLngPair;
  }
  if (showOnEnglish) {
    // 영어 사이트에 그대로 나가는 칸에 한글이 남지 않게 한다(번역하지 않은 원문 등).
    for (const k of ['titleEn', 'descriptionEn', 'neighborhoodEn'] as const) {
      if (!errors[k] && HANGUL.test(value[k])) errors[k] = MSG.englishOnly;
    }
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}

/** 설정 화면 폼. OHA 칸 이름은 'oha.<계급>.with' / 'oha.<계급>.without'. */
export function parseSettingsForm(fd: FormData): ParseResult<SiteSettings, Record<string, string>> {
  const errors: Record<string, string> = {};
  const r = makeReader<string>(fd, errors);
  const optionalText = (k: string) => r.text(k, false);

  const kakaoChannelUrl = optionalText('kakaoChannelUrl');
  if (kakaoChannelUrl && !/^https:\/\/\S+$/.test(kakaoChannelUrl)) errors.kakaoChannelUrl = 'https://로 시작하는 링크를 입력하세요';

  const whatsappNumber = r.str('whatsappNumber').replace(/\D/g, '');
  if (whatsappNumber && (whatsappNumber.length < 10 || whatsappNumber.length > 15)) errors.whatsappNumber = '국가번호를 포함한 전화번호를 입력하세요 (예: 82 10 1234 5678)';

  const email = optionalText('email');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = '이메일 형식이 아닙니다';

  const rate = r.number('krwPerUsd', { required: false, min: 0 });
  if (rate === 0) errors.krwPerUsd = '0보다 커야 합니다';

  const value: SiteSettings = {
    officeName: optionalText('officeName'),
    officeAddress: optionalText('officeAddress'),
    registrationNumber: optionalText('registrationNumber'),
    brokerName: optionalText('brokerName'),
    phone: optionalText('phone'),
    email,
    kakaoChannelUrl,
    whatsappNumber,
    krwPerUsd: rate,
    ohaMaxDepositKrw: r.number('ohaMaxDepositKrw', NN) ?? 0,
    ohaTable: OHA_RANKS.map((rank) => ({
      rank,
      withDependentsUsd: r.number(`oha.${rank}.with`, { ...NN, required: false }) ?? 0,
      withoutDependentsUsd: r.number(`oha.${rank}.without`, { ...NN, required: false }) ?? 0,
    })),
  };
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}
