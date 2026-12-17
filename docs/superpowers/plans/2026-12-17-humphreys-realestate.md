# 캠프 험프리스 부동산 매물 사이트 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 한국어/English 전환, OHA 검색, 언어별 메신저 버튼, 자동 번역이 되는 매물 관리자 화면을 갖춘 캠프 험프리스 근처 매물 사이트를 만든다.

**Architecture:** Next.js App Router 한 프로젝트 안에 공개 사이트(`/ko`, `/en`)와 관리자 화면(`/admin`, 한국어 전용)을 둔다. 데이터 접근은 `ListingRepository`, `SettingsRepository`, `PhotoStorage` 인터페이스 뒤에 숨긴다. 구현체는 두 가지다. `local`(JSON 파일과 `public/uploads-dev`, 개발과 테스트용, 외부 계정 불필요)과 `supabase`(운영용)이고, 환경변수 `DATA_BACKEND`로 고른다. 검색, OHA 판정, 가격 표시, 입력 검증은 모두 순수 함수로 만들어 단위 테스트한다.

**Tech Stack:** Next.js 16 (App Router, TypeScript, Tailwind CSS), Vitest + Testing Library, Playwright, Supabase (`@supabase/supabase-js`, `@supabase/ssr`), react-leaflet + OpenStreetMap 타일, DeepL API Free

**Spec:** `docs/superpowers/specs/2026-12-17-humphreys-realestate-design.md`

## Global Constraints

- Node 26 / npm 11 환경이다. Docker가 없으므로 로컬 Supabase는 쓰지 않는다. 개발과 테스트는 `DATA_BACKEND=local`로 한다.
- Next 16 규칙: 요청 가로채기는 `src/proxy.ts`(구 middleware)에 둔다. 페이지의 `params`와 `searchParams`는 `Promise`이므로 `await`한다.
- 공개 사이트의 모든 문구는 `src/i18n/ko.ts`와 `src/i18n/en.ts`에서 가져온다. 컴포넌트에 문구를 하드코딩하지 않는다. 관리자 화면은 한국어만 지원하며 하드코딩해도 된다.
- 한국어 화면에는 **카카오톡** 버튼만, 영어 화면에는 **WhatsApp** 버튼만 오른쪽 아래에 떠 있게 한다. 매물별 상담 블록은 만들지 않는다.
- 정확한 주소(`exactAddress`)와 정확한 좌표는 공개 페이지의 HTML이나 클라이언트 props에 절대 들어가면 안 된다. 공개 페이지는 반드시 `toPublicListing()`을 거친 데이터만 쓴다.
- `SITE_PUBLIC`이 `"true"`가 아니면 모든 페이지에 `noindex`를 붙이고 `robots.txt`로 전체를 막는다. `/admin`은 항상 noindex다.
- 서비스 키(`SUPABASE_SERVICE_ROLE_KEY`, `DEEPL_API_KEY`, `SESSION_SECRET`)는 서버 코드에서만 읽는다. 이름에 `NEXT_PUBLIC_`를 붙이지 않는다.
- 커밋 메시지 끝에는 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`를 붙인다.

## 이 계획에서 정한 값 (spec에 없던 결정)

- 기본 언어: `Accept-Language`의 첫 번째 언어 태그가 `ko`로 시작하면 `/ko`, 아니면 `/en`으로 보낸다.
- 공개 좌표: 소수점 셋째 자리로 반올림하고(약 100m), 지도에는 반경 300m 원으로 표시한다.
- OHA 검색 제외 기준: 거래 유형이 `monthly`가 아니거나, 보증금이 설정값 `ohaMaxDepositKrw`(초기값 5,000,000원)를 넘는 매물은 OHA 검색에서 뺀다.
- OHA 표의 한도가 0인 계급은 "미설정"으로 보고 선택지에 보여 주지 않는다. 표 전체가 미설정이면 OHA 검색 UI를 숨긴다. 운영 초기값은 모두 0이고, 중개사가 입력한다(수치를 지어내지 않는다).
- 환율(`krwPerUsd`)이 `null`이면 원화를 달러로 바꾸지 않는다. 이 경우 `monthlyRentUsd`가 있는 매물만 달러로 표시하고 OHA 비교도 그 매물만 한다.
- 거래 완료(`completed`) 매물은 목록에서 빠지지만, 상세 주소로 들어오면 "거래 완료" 배너와 함께 보여 준다(공유된 링크가 깨지지 않게). 숨김(`hidden`) 매물은 404다. `/en`에서 `showOnEnglish=false`인 매물도 404다.
- `showOnEnglish=true`로 저장하려면 `titleEn`, `descriptionEn`, `neighborhoodEn`이 비어 있으면 안 된다.
- 사진은 매물당 최대 15장, 장당 10MB 이하, jpeg/png/webp만 받는다. 업로드 순서대로 보여 주고 첫 장이 대표 사진이다. 삭제만 지원하고 순서 변경은 지원하지 않는다.
- 지도: react-leaflet + OpenStreetMap 타일. 기본 중심 좌표는 캠프 험프리스 `36.963, 127.031`, 확대 수준 13.
- 관리자 로그인: `local`에서는 `ADMIN_ACCOUNTS="email:password,email:password"`와 HMAC 서명 쿠키를 쓴다. `supabase`에서는 Supabase Auth(이메일/비밀번호)를 쓰고, `ADMIN_EMAILS`에 있는 이메일만 허용한다. 가입 페이지는 만들지 않는다.
- E2E 테스트용 번역기: `TRANSLATOR=fake`이면 `"[EN] " + 원문`을 돌려준다.

## Review Focus

1. **영어 화면에 한국어가 섞이는 경우:** 영어 번역이 빈 매물이 `/en`에 나오면 안 된다. Task 2의 `parseListingForm` 테스트와 Task 3의 `filterListings` 테스트로 막는다.
2. **정확한 주소 유출:** 상세 페이지 HTML에 `exactAddress`가 들어가면 안 된다. Task 2의 `toPublicListing` 테스트와 Task 6의 E2E 테스트로 막는다.
3. **가격 입력 형식:** `1,500,000`(쉼표), 앞뒤 공백, 빈 칸, 음수, 문자가 들어와도 깨지지 않고 해당 칸에 오류를 보여 줘야 한다. Task 2의 `parseListingForm` 테스트로 막는다.
4. **설정이 비어 있는 경우:** 환율이 `null`이거나, OHA 표가 비었거나, 없는 계급이 URL로 들어와도 화면이 깨지지 않아야 한다. Task 2의 OHA 테스트와 Task 3의 `parseCriteria` 테스트로 막는다.
5. **사진 없는 매물:** 목록과 상세에서 대체 이미지를 보여 줘야 한다. Task 5와 Task 6의 컴포넌트 테스트로 막는다.

---

## 파일 구조

```
src/
  proxy.ts                         # 언어 리다이렉트
  i18n/ko.ts, en.ts                # 공개 사이트 문구
  lib/i18n.ts                      # Locale, pickLocale, switchLocalePath, getDictionary
  lib/listings/types.ts            # 도메인 타입
  lib/listings/public.ts           # toPublicListing
  lib/listings/oha.ts              # rentInUsd, isOhaEligible, availableRanks
  lib/listings/format.ts           # formatKrwKorean, formatPrice
  lib/listings/validate.ts         # parseListingForm, defaultShowOnEnglish
  lib/listings/search.ts           # parseCriteria, filterListings
  lib/data/types.ts                # Repository 인터페이스
  lib/data/local.ts                # local 백엔드
  lib/data/supabase.ts             # supabase 백엔드
  lib/data/index.ts                # getData()
  lib/data/seed.ts                 # 개발용 샘플 데이터
  lib/auth/session.ts              # signSession, verifySession, checkLocalCredentials
  lib/auth/index.ts                # getAdmin, signIn, signOut
  lib/translate.ts                 # translateKoToEn
  components/public/*              # Header, LanguageToggle, Footer, MessengerButton, ListingCard, ListingMap, PhotoCarousel, SearchForm
  components/admin/*               # ListingForm, PhotoUploader, SettingsForm
  app/[locale]/layout.tsx, page.tsx, listings/page.tsx, listings/[number]/page.tsx, contact/page.tsx
  app/admin/login/page.tsx, admin/layout.tsx, admin/page.tsx, admin/listings/new/page.tsx, admin/listings/[number]/page.tsx, admin/settings/page.tsx
  app/admin/actions.ts             # server actions
  app/robots.ts
supabase/migrations/0001_init.sql
tests/unit/**, tests/e2e/**
docs/handoff.md                    # 중개사용 운영 안내(한국어)
```

---

### Task 1: 프로젝트 뼈대, 언어 라우팅, noindex

**Files:**
- Create: Next.js 프로젝트(현재 폴더), `vitest.config.ts`, `playwright.config.ts`, `.env.example`, `src/lib/i18n.ts`, `src/i18n/ko.ts`, `src/i18n/en.ts`, `src/proxy.ts`, `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`(임시), `src/app/robots.ts`
- Test: `tests/unit/i18n.test.ts`

**Interfaces:**
- Produces: `type Locale = 'ko' | 'en'`, `LOCALES`, `isLocale(s: string): s is Locale`, `pickLocale(acceptLanguage: string | null): Locale`, `switchLocalePath(pathname: string, to: Locale): string`, `getDictionary(locale: Locale): Dictionary`(`Dictionary = typeof ko`), `isSitePublic(): boolean`

- [ ] **Step 1:** `npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm`을 실행한다. 이미 있는 `docs/`와 `.git`은 유지한다. `vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @playwright/test`를 dev 의존성으로 설치하고, `npx playwright install chromium`을 실행한다. `package.json` scripts에 `"test": "vitest run"`, `"e2e": "playwright test"`를 넣는다. Playwright `webServer`는 `DATA_BACKEND=local TRANSLATOR=fake ADMIN_ACCOUNTS=a@test.com:pw,b@test.com:pw SESSION_SECRET=test-secret npm run dev`로 띄운다. `.gitignore`에 `.data/`와 `public/uploads-dev/`를 추가한다.
- [ ] **Step 2: 실패하는 테스트 작성**

```ts
// tests/unit/i18n.test.ts
import { pickLocale, switchLocalePath, getDictionary } from '@/lib/i18n';
test('pickLocale', () => {
  expect(pickLocale('ko-KR,ko;q=0.9,en;q=0.8')).toBe('ko');
  expect(pickLocale('en-US,en;q=0.9,ko;q=0.5')).toBe('en');
  expect(pickLocale(null)).toBe('en');
  expect(pickLocale('')).toBe('en');
});
test('switchLocalePath keeps rest of path and query', () => {
  expect(switchLocalePath('/ko/listings/23', 'en')).toBe('/en/listings/23');
  expect(switchLocalePath('/en', 'ko')).toBe('/ko');
  expect(switchLocalePath('/en/listings?rank=E-5', 'ko')).toBe('/ko/listings?rank=E-5');
});
test('ko and en dictionaries have identical key structure', () => {
  const keys = (o: object, p = ''): string[] => Object.entries(o).flatMap(([k, v]) =>
    typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}`]);
  expect(keys(getDictionary('en')).sort()).toEqual(keys(getDictionary('ko')).sort());
});
```

- [ ] **Step 3:** `npm test -- i18n`를 실행한다. 기대 결과: 모듈이 없어서 FAIL.
- [ ] **Step 4:** `src/lib/i18n.ts`와 사전 파일을 구현한다. 사전에는 이후 Task에서 쓰는 키(nav, search, listing, oha, contact, footer, messenger, options, directions, buildingTypes, dealTypes)를 지금 미리 다 만들어 둔다. 키를 나중에 추가할 때는 ko와 en에 함께 넣는다. `src/proxy.ts`는 `/ko`, `/en`, `/admin`, `/api`, `/_next`, `/uploads-dev`, 정적 파일이 아닌 경로를 `/${pickLocale(...)}${pathname}`으로 307 리다이렉트한다. `[locale]/layout.tsx`는 locale이 올바르지 않으면 `notFound()`를 부르고, `<html lang>`을 locale로 설정한다. `isSitePublic()`이 false이면 `metadata.robots = { index: false, follow: false }`로 한다. `robots.ts`는 공개 전에는 `Disallow: /`, 공개 후에는 `Disallow: /admin`을 돌려준다.
- [ ] **Step 5:** `npm test`가 PASS이고, `npm run dev` 후 `/`가 브라우저 언어에 따라 `/ko` 또는 `/en`으로 리다이렉트되는지 확인한다.
- [ ] **Step 6: 커밋** `git add -A && git commit -m "feat: scaffold Next.js app with ko/en routing and noindex"`

---

### Task 2: 도메인 타입과 순수 로직 (공개 변환, OHA, 가격 표시, 입력 검증)

**Files:**
- Create: `src/lib/listings/{types,public,oha,format,validate}.ts`
- Test: `tests/unit/listings/{public,oha,format,validate}.test.ts`, `tests/unit/fixtures.ts`(`makeListing(overrides)`, `makeSettings(overrides)`, `pub(overrides) = toPublicListing(makeListing(overrides))`. `makeListing`의 기본 `createdAt`은 `number`에서 만들어서 번호가 클수록 최신이 되게 한다.)

**Interfaces:**
- Produces (`types.ts`):

```ts
export type DealType = 'monthly' | 'jeonse' | 'sale';
export type ListingStatus = 'published' | 'hidden' | 'completed';
export type BuildingType = 'apartment' | 'villa' | 'officetel' | 'house' | 'townhouse';
export type Direction = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';
export const OPTION_KEYS = ['furnished', 'parking', 'pets', 'elevator', 'aircon', 'washer'] as const;
export type OptionKey = typeof OPTION_KEYS[number];
export interface ListingInput {
  dealType: DealType; status: ListingStatus; showOnEnglish: boolean;
  depositKrw: number; monthlyRentKrw: number | null; monthlyRentUsd: number | null; priceKrw: number | null;
  maintenanceFeeKrw: number; exclusiveAreaM2: number; supplyAreaM2: number | null;
  rooms: number; bathrooms: number; floor: number; totalFloors: number;
  buildingType: BuildingType; approvalDate: string /* YYYY-MM-DD */; direction: Direction; parkingSpaces: number;
  neighborhoodKo: string; neighborhoodEn: string; exactAddress: string; lat: number; lng: number;
  nearestGate: string; minutesToGate: number; availableFrom: string /* YYYY-MM-DD or '' = 즉시 */;
  options: OptionKey[]; photos: string[];
  titleKo: string; titleEn: string; descriptionKo: string; descriptionEn: string;
}
export interface Listing extends ListingInput { number: number; createdAt: string; updatedAt: string; updatedBy: string; }
export type PublicListing = Omit<Listing, 'exactAddress' | 'updatedBy'>;
export interface OhaRow { rank: string; withDependentsUsd: number; withoutDependentsUsd: number; }
export interface SiteSettings {
  officeName: string; officeAddress: string; registrationNumber: string; brokerName: string;
  phone: string; email: string; kakaoChannelUrl: string; whatsappNumber: string /* 국가번호 포함 숫자만 */;
  krwPerUsd: number | null; ohaMaxDepositKrw: number; ohaTable: OhaRow[];
}
export const OHA_RANKS = ['E-1','E-2','E-3','E-4','E-5','E-6','E-7','E-8','E-9','W-1','W-2','W-3','W-4','W-5','O-1','O-2','O-3','O-4','O-5','O-6','O-7'] as const;
```

- Produces (functions): `toPublicListing(l: Listing): PublicListing`, `rentInUsd(l: PublicListing, krwPerUsd: number | null): { usd: number; converted: boolean } | null`, `availableRanks(s: SiteSettings): string[]`, `isOhaEligible(l: PublicListing, rank: string, withDependents: boolean, s: SiteSettings): boolean`, `formatKrwKorean(n: number): string`, `formatPrice(l: PublicListing, locale: Locale, krwPerUsd: number | null): string`, `defaultShowOnEnglish(d: DealType): boolean`, `parseListingForm(fd: FormData): { ok: true; value: ListingInput } | { ok: false; errors: Partial<Record<keyof ListingInput, string>> }`

- [ ] **Step 1: 실패하는 테스트 작성** (핵심 단언만 적는다. 픽스처 기본값은 월세, 보증금 3,000,000, 월세 1,500,000, `showOnEnglish: true`)

```ts
// public.test.ts
test('strips private fields and rounds coordinates', () => {
  const p = toPublicListing(makeListing({ exactAddress: '팽성읍 안정리 123-4 101호', lat: 36.963456, lng: 127.031789 }));
  expect(p).not.toHaveProperty('exactAddress'); expect(p).not.toHaveProperty('updatedBy');
  expect(p.lat).toBe(36.963); expect(p.lng).toBe(127.032);
  expect(JSON.stringify(p)).not.toContain('123-4');
});
// oha.test.ts
const s = makeSettings({ krwPerUsd: 1500, ohaMaxDepositKrw: 5_000_000,
  ohaTable: [{ rank: 'E-5', withDependentsUsd: 1200, withoutDependentsUsd: 1000 }, { rank: 'O-3', withDependentsUsd: 0, withoutDependentsUsd: 0 }] });
test('converts KRW rent when no USD rent', () =>
  expect(rentInUsd(toPublicListing(makeListing({ monthlyRentKrw: 1_500_000 })), 1500)).toEqual({ usd: 1000, converted: true }));
test('prefers USD rent', () =>
  expect(rentInUsd(toPublicListing(makeListing({ monthlyRentUsd: 1100 })), 1500)).toEqual({ usd: 1100, converted: false }));
test('null rate and no USD rent → null', () => expect(rentInUsd(toPublicListing(makeListing()), null)).toBeNull());
test('eligibility', () => {
  const l = toPublicListing(makeListing({ monthlyRentKrw: 1_650_000 })); // $1,100
  expect(isOhaEligible(l, 'E-5', true, s)).toBe(true);
  expect(isOhaEligible(l, 'E-5', false, s)).toBe(false);
  expect(isOhaEligible(l, 'O-3', true, s)).toBe(false);   // 미설정 계급
  expect(isOhaEligible(l, 'X-99', true, s)).toBe(false);  // 없는 계급
  expect(isOhaEligible(toPublicListing(makeListing({ depositKrw: 10_000_000 })), 'E-5', true, s)).toBe(false);
  expect(isOhaEligible(toPublicListing(makeListing({ dealType: 'jeonse', monthlyRentKrw: null, priceKrw: 200_000_000 })), 'E-5', true, s)).toBe(false);
  expect(isOhaEligible(l, 'E-5', true, { ...s, krwPerUsd: null })).toBe(false);
});
test('availableRanks hides zero rows', () => expect(availableRanks(s)).toEqual(['E-5']));
// format.test.ts
test('formatKrwKorean', () => {
  expect(formatKrwKorean(250_000_000)).toBe('2억 5,000만'); expect(formatKrwKorean(300_000_000)).toBe('3억');
  expect(formatKrwKorean(5_000_000)).toBe('500만'); expect(formatKrwKorean(1_250_000)).toBe('125만'); expect(formatKrwKorean(0)).toBe('0');
});
test('formatPrice', () => {
  const m = toPublicListing(makeListing({ depositKrw: 5_000_000, monthlyRentKrw: 1_200_000 }));
  expect(formatPrice(m, 'ko', 1500)).toBe('월세 500만 / 120만');
  expect(formatPrice(m, 'en', 1500)).toBe('≈ $800/mo');
  expect(formatPrice(toPublicListing(makeListing({ monthlyRentUsd: 1650 })), 'en', 1500)).toBe('$1,650/mo');
  expect(formatPrice(m, 'en', null)).toBe('₩1,200,000/mo');
  expect(formatPrice(toPublicListing(makeListing({ dealType: 'jeonse', monthlyRentKrw: null, priceKrw: 250_000_000 })), 'ko', null)).toBe('전세 2억 5,000만');
});
// validate.test.ts — validForm()는 모든 필드가 올바른 FormData를 돌려주는 헬퍼
test('accepts commas and whitespace in numbers', () => {
  const r = parseListingForm(validForm({ depositKrw: ' 5,000,000 ', monthlyRentKrw: '1,200,000' }));
  expect(r.ok && r.value.depositKrw).toBe(5_000_000); expect(r.ok && r.value.monthlyRentKrw).toBe(1_200_000);
});
test.each([['depositKrw', '-1'], ['depositKrw', 'abc'], ['exclusiveAreaM2', ''], ['rooms', '1.5']])('rejects %s=%s', (k, v) => {
  const r = parseListingForm(validForm({ [k]: v })); expect(r.ok).toBe(false); expect(!r.ok && r.errors[k as 'rooms']).toBeTruthy();
});
test('monthly requires monthlyRentKrw; jeonse/sale require priceKrw', () => {
  expect(parseListingForm(validForm({ monthlyRentKrw: '' })).ok).toBe(false);
  expect(parseListingForm(validForm({ dealType: 'sale', monthlyRentKrw: '', priceKrw: '' })).ok).toBe(false);
});
test('showOnEnglish requires English fields', () => {
  const r = parseListingForm(validForm({ showOnEnglish: 'on', titleEn: '  ' }));
  expect(!r.ok && r.errors.titleEn).toBeTruthy();
  expect(parseListingForm(validForm({ showOnEnglish: '', titleEn: '' })).ok).toBe(true);
});
test('defaultShowOnEnglish', () => {
  expect(defaultShowOnEnglish('monthly')).toBe(true); expect(defaultShowOnEnglish('jeonse')).toBe(false); expect(defaultShowOnEnglish('sale')).toBe(false);
});
```

- [ ] **Step 2:** `npm test -- listings`를 실행한다. 기대 결과: FAIL.
- [ ] **Step 3:** 다섯 모듈을 구현한다. `parseListingForm`의 `photos`와 `options`는 `fd.getAll()`로 읽는다. 오류 문구는 한국어로 쓴다(관리자 전용). 예: `"숫자를 입력하세요"`, `"0 이상이어야 합니다"`, `"영어 사이트에 표시하려면 영어 제목이 필요합니다"`.
- [ ] **Step 4:** `npm test`가 PASS인지 확인한다.
- [ ] **Step 5: 커밋** `feat: listing domain types, OHA eligibility, price formatting, form validation`

---

### Task 3: 검색 조건 파싱과 필터

**Files:**
- Create: `src/lib/listings/search.ts`
- Test: `tests/unit/listings/search.test.ts`

**Interfaces:**
- Consumes: Task 2 타입, `isOhaEligible`
- Produces: `interface SearchCriteria { dealType?: DealType; minPrice?: number; maxPrice?: number; minRooms?: number; neighborhood?: string; maxMinutesToGate?: number; rank?: string; withDependents: boolean }`, `parseCriteria(p: Record<string, string | string[] | undefined>, s: SiteSettings): SearchCriteria`, `filterListings(ls: PublicListing[], c: SearchCriteria, locale: Locale, s: SiteSettings): PublicListing[]`, `neighborhoodsOf(ls: PublicListing[], locale: Locale): string[]`

`minPrice`/`maxPrice`는 원 단위로, 월세는 월세 금액, 전세와 매매는 `priceKrw`와 비교한다. URL 키는 `deal`, `min`, `max`, `rooms`, `area`, `gate`, `rank`, `family`(값 `1`)이다.

- [ ] **Step 1: 실패하는 테스트 작성**

```ts
test('parseCriteria ignores junk and unknown ranks', () => {
  const c = parseCriteria({ deal: 'monthly', min: 'abc', rooms: '2', rank: 'X-99', family: '1' }, s);
  expect(c).toEqual({ dealType: 'monthly', minRooms: 2, withDependents: true });
  expect(parseCriteria({ deal: 'bogus', rank: 'E-5' }, s)).toEqual({ rank: 'E-5', withDependents: false });
});
test('only published listings; en excludes showOnEnglish=false', () => {
  const ls = [pub({ number: 1 }), pub({ number: 2, status: 'hidden' }), pub({ number: 3, status: 'completed' }), pub({ number: 4, showOnEnglish: false })];
  expect(filterListings(ls, { withDependents: false }, 'ko', s).map(l => l.number)).toEqual([4, 1]);
  expect(filterListings(ls, { withDependents: false }, 'en', s).map(l => l.number)).toEqual([1]);
});
test('sorted newest first by createdAt', () => { /* createdAt가 다른 두 매물 → 최신이 먼저 */ });
test('rank filter applies OHA eligibility', () => {
  const ls = [pub({ number: 1, monthlyRentKrw: 1_500_000 }), pub({ number: 2, monthlyRentKrw: 3_000_000 })];
  expect(filterListings(ls, { rank: 'E-5', withDependents: true }, 'en', s).map(l => l.number)).toEqual([1]);
});
test('neighborhood, rooms, gate minutes, price', () => { /* 각 조건 하나씩 걸어서 기대 번호 확인 */ });
test('neighborhoodsOf returns unique sorted names in locale', () =>
  expect(neighborhoodsOf([pub({ neighborhoodKo: '안정리', neighborhoodEn: 'Anjeong-ri' }), pub({ neighborhoodKo: '안정리', neighborhoodEn: 'Anjeong-ri' })], 'en')).toEqual(['Anjeong-ri']));
```

- [ ] **Step 2:** FAIL인지 확인한다. **Step 3:** 구현한다. **Step 4:** `npm test` PASS를 확인한다.
- [ ] **Step 5: 커밋** `feat: search criteria parsing and listing filter`

---

### Task 4: 데이터 계층 (인터페이스 + local 백엔드 + 샘플 데이터)

**Files:**
- Create: `src/lib/data/{types,local,index,seed}.ts`
- Test: `tests/unit/data/local.test.ts`

**Interfaces:**
- Produces:

```ts
export interface ListingRepository {
  list(): Promise<Listing[]>;
  getByNumber(n: number): Promise<Listing | null>;
  create(input: ListingInput, by: string): Promise<Listing>;
  update(n: number, input: ListingInput, by: string): Promise<Listing>; // 없으면 throw
}
export interface SettingsRepository { get(): Promise<SiteSettings>; update(s: SiteSettings): Promise<void>; }
export interface PhotoStorage { upload(file: File): Promise<string>; remove(url: string): Promise<void>; } // upload은 공개 URL을 반환
export interface DataBackend { listings: ListingRepository; settings: SettingsRepository; photos: PhotoStorage; }
export function createLocalBackend(opts: { dataFile: string; uploadDir: string; publicPrefix: string }): DataBackend;
export function getData(): DataBackend; // DATA_BACKEND=local|supabase, 기본 local. local은 .data/store.json, public/uploads-dev, '/uploads-dev'
```

- `seed.ts`: 파일이 없을 때 넣는 샘플 매물 8건(월세 5, 전세 2, 매매 1, 그중 하나는 사진 없음, 하나는 `showOnEnglish=false`)과 샘플 설정(`krwPerUsd: 1400`, OHA 표에 E-4~E-7, O-1~O-3 예시 값, 설정 이름은 `"샘플 공인중개사사무소"`). 모든 샘플 텍스트에는 "(샘플)"을 붙인다. 운영(supabase) 초기값과는 별개다.

- [ ] **Step 1: 실패하는 테스트 작성** (임시 폴더는 `fs.mkdtempSync`)

```ts
test('seeds on first use', async () => expect((await b.listings.list()).length).toBe(8));
test('create assigns next number and records author', async () => {
  const l = await b.listings.create(input(), 'a@test.com');
  expect(l.number).toBe(9); expect(l.updatedBy).toBe('a@test.com'); expect(l.createdAt).toBe(l.updatedAt);
});
test('update changes fields and updatedBy, keeps number/createdAt', async () => {
  const before = await b.listings.getByNumber(1);
  const after = await b.listings.update(1, { ...input(), titleKo: '바뀜' }, 'b@test.com');
  expect(after).toMatchObject({ number: 1, titleKo: '바뀜', updatedBy: 'b@test.com', createdAt: before!.createdAt });
});
test('update unknown number throws', async () => await expect(b.listings.update(999, input(), 'a@test.com')).rejects.toThrow());
test('persists across instances', async () => { /* create 후 같은 경로로 새 백엔드를 만들면 보인다 */ });
test('photo upload writes file and returns public URL; remove deletes it', async () => { /* new File([...], 'a.jpg', {type:'image/jpeg'}) */ });
test('settings roundtrip', async () => { /* update 후 get이 같은 값 */ });
```

- [ ] **Step 2:** FAIL 확인. **Step 3:** 구현한다(쓰기는 임시 파일에 쓴 뒤 rename). **Step 4:** PASS 확인.
- [ ] **Step 5: 커밋** `feat: data repositories with local JSON backend and sample seed`

---

### Task 5: 공통 레이아웃 (헤더, 언어 전환, 푸터, 메신저 버튼) + 매물 카드

**Files:**
- Create: `src/components/public/{Header,LanguageToggle,Footer,MessengerButton,ListingCard}.tsx`
- Modify: `src/app/[locale]/layout.tsx`
- Test: `tests/unit/components/{MessengerButton,Footer,ListingCard}.test.tsx`

**Interfaces:**
- Consumes: `getDictionary`, `switchLocalePath`, `SiteSettings`, `PublicListing`, `formatPrice`
- Produces: `<MessengerButton locale settings />`, `<Footer locale settings />`, `<ListingCard listing locale krwPerUsd />`, `<LanguageToggle locale />`(클라이언트 컴포넌트, `usePathname` + `useSearchParams`)

- [ ] **Step 1: 실패하는 테스트 작성**

```tsx
test('ko shows only KakaoTalk', () => {
  render(<MessengerButton locale="ko" settings={makeSettings({ kakaoChannelUrl: 'https://pf.kakao.com/_abc/chat', whatsappNumber: '821012345678' })} />);
  expect(screen.getByRole('link', { name: /카카오톡/ })).toHaveAttribute('href', 'https://pf.kakao.com/_abc/chat');
  expect(screen.queryByRole('link', { name: /WhatsApp/i })).toBeNull();
});
test('en shows only WhatsApp', () => {
  render(<MessengerButton locale="en" settings={makeSettings({ whatsappNumber: '821012345678' })} />);
  expect(screen.getByRole('link', { name: /WhatsApp/i })).toHaveAttribute('href', 'https://wa.me/821012345678');
  expect(screen.queryByRole('link', { name: /카카오톡|KakaoTalk/ })).toBeNull();
});
test('renders nothing when the link for that locale is empty', () => {
  const { container } = render(<MessengerButton locale="en" settings={makeSettings({ whatsappNumber: '' })} />);
  expect(container).toBeEmptyDOMElement();
});
test('Footer shows legal office info', () => { /* officeName, registrationNumber, brokerName, officeAddress, phone, email 텍스트가 모두 보인다 */ });
test('ListingCard without photos shows placeholder', () => {
  render(<ListingCard listing={pub({ photos: [] })} locale="ko" krwPerUsd={1400} />);
  expect(screen.getByRole('img')).toHaveAttribute('src', expect.stringContaining('placeholder'));
});
test('ListingCard links to locale detail page and shows number and price', () => { /* href="/en/listings/3", "#3", formatPrice 결과 */ });
```

- [ ] **Step 2:** FAIL 확인. **Step 3:** 구현한다. 메신저 버튼은 `fixed bottom-4 right-4`로 두고 `target="_blank" rel="noopener"`를 붙인다. 대체 이미지는 `public/placeholder.svg`로 만든다. layout은 `getData().settings.get()`을 읽어 Header, Footer, MessengerButton에 넘긴다. **Step 4:** PASS 확인.
- [ ] **Step 5: 커밋** `feat: public layout with language toggle, legal footer, per-locale messenger button`

---

### Task 6: 매물 목록(검색 + 지도)과 매물 상세 페이지

**Files:**
- Create: `src/app/[locale]/listings/page.tsx`, `src/app/[locale]/listings/[number]/page.tsx`, `src/components/public/{SearchForm,ListingMap,PhotoCarousel}.tsx`
- Test: `tests/unit/components/PhotoCarousel.test.tsx`, `tests/e2e/public.spec.ts`

**Interfaces:**
- Consumes: `parseCriteria`, `filterListings`, `neighborhoodsOf`, `availableRanks`, `toPublicListing`, `ListingCard`, `getData`
- Produces: `<ListingMap points={{ number: number; lat: number; lng: number; label: string }[]} />`(클라이언트 전용, `next/dynamic` `ssr: false`, 반경 300m 원, 클릭하면 상세 페이지로 이동)

목록 페이지: `SearchForm`은 GET 폼이라 URL이 검색 조건을 담는다. 영어 화면이고 `availableRanks`가 비어 있지 않을 때만 계급 선택과 가족 동반 체크박스를 보여 준다. 결과는 카드 목록과 지도를 나란히 놓고, 모바일에서는 세로로 쌓는다. 결과가 없으면 사전의 `search.noResults` 문구를 보여 준다.
상세 페이지: 숫자가 아닌 `number`, 없는 매물, `hidden`, 또는 `/en`에서 `showOnEnglish=false`이면 `notFound()`를 부른다. `completed`이면 상단에 `listing.completedBanner` 배너를 띄운다. 법정 표시 항목(거래 유형, 가격, 관리비, 면적, 건물 종류, 층/총 층, 사용승인일, 방향, 방/욕실, 주차, 입주 가능일, 동네, 가까운 게이트와 분)을 표로 보여 준다. 설명은 locale에 맞는 언어로 보여 준다. 매물 번호 `#N`을 크게 표시한다(메신저로 문의할 때 말할 수 있게).

- [ ] **Step 1: 실패하는 테스트 작성**

```tsx
// PhotoCarousel.test.tsx
test('no photos → single placeholder, no nav buttons', () => { /* img src placeholder, 이전/다음 버튼 없음 */ });
test('next/prev cycles photos', () => { /* 3장, 다음 3번 → 첫 장 */ });
```

```ts
// public.spec.ts (local 백엔드 샘플 데이터 기준)
test('ko has Kakao button, en has WhatsApp', async ({ page }) => { /* /ko/listings, /en/listings 각각 확인 */ });
test('language toggle keeps listing path', async ({ page }) => { await page.goto('/ko/listings/1'); await page.getByRole('link', { name: 'English' }).click(); await expect(page).toHaveURL(/\/en\/listings\/1$/); });
test('detail HTML never contains exact address', async ({ page, request }) => {
  const html = await (await request.get('/ko/listings/1')).text();
  expect(html).not.toContain('(샘플) 정확한 주소');   // seed의 exactAddress 접두어
});
test('en hides listing with showOnEnglish=false (404)', async ({ request }) => { /* 해당 샘플 번호로 /en 요청 시 404, /ko는 200 */ });
test('OHA rank filter narrows results', async ({ page }) => { /* /en/listings?rank=E-4&family=1 결과 수 < 전체 수 */ });
test('noindex meta present when SITE_PUBLIC unset', async ({ page }) => { await page.goto('/ko'); await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/); });
```

- [ ] **Step 2:** FAIL 확인(`npm test`, `npm run e2e`). **Step 3:** 구현한다. `npm i leaflet react-leaflet`, `npm i -D @types/leaflet`. **Step 4:** 둘 다 PASS 확인.
- [ ] **Step 5: 커밋** `feat: listing search with map and listing detail page`

---

### Task 7: 홈과 문의 페이지

**Files:**
- Modify: `src/app/[locale]/page.tsx`
- Create: `src/app/[locale]/contact/page.tsx`
- Test: `tests/e2e/public.spec.ts`에 추가

홈: 제목, 간단한 검색(거래 유형, 그리고 영어 화면이면 OHA 계급) → `/[locale]/listings?...`로 이동, 최신 공개 매물 6건(`filterListings` 결과 앞부분). 영어 홈에는 기지 근처 집 찾기에 맞춘 소개 문구(`home.enIntro`)를 넣는다. 문의 페이지: 사무소 법정 정보, 전화(`tel:`), 이메일(`mailto:`), 그리고 그 언어의 메신저 링크.

- [ ] **Step 1: 실패하는 E2E 테스트 작성**

```ts
test('home shows up to 6 latest listings and search goes to listings', async ({ page }) => { /* /ko 카드 수 ≤ 6, 검색 제출 → URL /ko/listings?deal=... */ });
test('contact page has tel and mailto links', async ({ page }) => { /* a[href^="tel:"], a[href^="mailto:"] 존재 */ });
```

- [ ] **Step 2:** FAIL 확인. **Step 3:** 구현한다. **Step 4:** PASS 확인. **Step 5: 커밋** `feat: home and contact pages`

---

### Task 8: 관리자 로그인과 접근 보호

**Files:**
- Create: `src/lib/auth/{session,index}.ts`, `src/app/admin/login/page.tsx`, `src/app/admin/(protected)/layout.tsx`, `src/app/admin/(protected)/page.tsx`(매물 목록 표: 번호, 제목, 거래 유형, 상태, 영어 표시 여부, 마지막 수정자/시각, 수정 링크, "새 매물" 버튼), `src/app/admin/actions.ts`(`loginAction`, `logoutAction`)
- Test: `tests/unit/auth/session.test.ts`, `tests/e2e/admin.spec.ts`

**Interfaces:**
- Produces: `signSession(email: string, secret: string, now?: number): string`, `verifySession(token: string, secret: string, now?: number): string | null`(14일 지나면 null), `checkLocalCredentials(email: string, password: string, accountsEnv: string): boolean`, `getAdmin(): Promise<{ email: string } | null>`, `signIn(email: string, password: string): Promise<boolean>`, `signOut(): Promise<void>`. 쿠키 이름은 `admin_session`이고 `httpOnly`, `sameSite=lax`, 운영에서는 `secure`다.

`admin/(protected)/layout.tsx`는 `getAdmin()`이 null이면 `/admin/login`으로 redirect한다. login 페이지는 이 그룹 밖(`src/app/admin/login`)에 둔다. 모든 관리자 server action도 처음에 `getAdmin()`을 다시 확인한다. layout이 action을 보호하지 않기 때문이다.

- [ ] **Step 1: 실패하는 테스트 작성**

```ts
test('session roundtrip and tamper', () => {
  const t = signSession('a@test.com', 'k', 0);
  expect(verifySession(t, 'k', 1000)).toBe('a@test.com');
  expect(verifySession(t, 'other', 1000)).toBeNull();
  expect(verifySession(t.replace('a@', 'b@'), 'k', 1000)).toBeNull();
  expect(verifySession(t, 'k', 15 * 86400_000)).toBeNull();
});
test('checkLocalCredentials', () => {
  expect(checkLocalCredentials('a@test.com', 'pw', 'a@test.com:pw,b@test.com:pw2')).toBe(true);
  expect(checkLocalCredentials('a@test.com', 'pw2', 'a@test.com:pw,b@test.com:pw2')).toBe(false);
  expect(checkLocalCredentials('a@test.com', 'pw', '')).toBe(false);
});
```

```ts
// admin.spec.ts
test('admin requires login', async ({ page }) => { await page.goto('/admin'); await expect(page).toHaveURL(/\/admin\/login/); });
test('wrong password shows error; right password reaches list', async ({ page }) => { /* "이메일 또는 비밀번호가 맞지 않습니다" 문구 → 로그인 성공 후 표에 샘플 매물 8행 */ });
```

- [ ] **Step 2:** FAIL 확인. **Step 3:** 구현한다(`crypto.createHmac('sha256')`, `timingSafeEqual`). supabase 분기는 Task 11에서 채우고, 지금은 `DATA_BACKEND=supabase`이면 `throw new Error('not implemented')`로 둔다. **Step 4:** PASS 확인.
- [ ] **Step 5: 커밋** `feat: admin login with signed session and protected admin area`

---

### Task 9: 자동 번역 + 매물 등록/수정 화면 + 사진 업로드

**Files:**
- Create: `src/lib/translate.ts`, `src/components/admin/{ListingForm,PhotoUploader}.tsx`, `src/app/admin/(protected)/listings/new/page.tsx`, `src/app/admin/(protected)/listings/[number]/page.tsx`
- Modify: `src/app/admin/actions.ts`(`saveListingAction`, `translateAction`, `uploadPhotoAction`, `removePhotoAction`)
- Test: `tests/unit/translate.test.ts`, `tests/e2e/admin.spec.ts`에 추가

**Interfaces:**
- Consumes: `parseListingForm`, `defaultShowOnEnglish`, `getData`, `getAdmin`
- Produces: `class TranslationUnavailableError extends Error`, `translateKoToEn(texts: string[], deps?: { fetch?: typeof fetch; apiKey?: string; mode?: 'deepl' | 'fake' }): Promise<string[]>`

DeepL 호출: `POST https://api-free.deepl.com/v2/translate`, 헤더 `Authorization: DeepL-Auth-Key ${key}`, JSON `{ text, source_lang: 'KO', target_lang: 'EN-US' }`, 응답 `translations[i].text`. 키가 `:fx`로 끝나지 않으면 `https://api.deepl.com`을 쓴다. 빈 문자열은 API에 보내지 않고 빈 문자열을 그대로 돌려준다. `deps`를 생략하면 `mode`는 `process.env.TRANSLATOR === 'fake' ? 'fake' : 'deepl'`, `apiKey`는 `process.env.DEEPL_API_KEY`, `fetch`는 전역 `fetch`다.

폼 동작: 한국어 칸(제목, 설명, 동네) 옆에 "영어 자동 번역" 버튼이 하나 있다. 누르면 세 칸을 번역해서 영어 칸을 **덮어쓴다**. 영어 칸이 이미 채워져 있으면 덮어쓰기 전에 `confirm('영어 내용을 덮어씁니다. 계속할까요?')`로 묻는다. 번역에 실패하면 `"자동 번역을 사용할 수 없습니다. 영어를 직접 입력하세요."`를 보여 주고 칸은 그대로 둔다. 새 매물에서 거래 유형을 바꾸면 "영어 사이트에 표시" 체크가 `defaultShowOnEnglish`로 바뀐다. 사용자가 체크를 직접 건드린 뒤에는 바꾸지 않는다. 저장에 실패하면 필드별 오류를 해당 칸 아래에 보여 주고 입력값을 유지한다. 지도 좌표는 지도를 클릭해서 고르게 한다(`ListingMap`과 같은 react-leaflet 사용, 관리자 화면에서는 정확한 핀). 사진은 Global Constraints와 "정한 값"의 제한을 서버와 클라이언트 양쪽에서 검사한다.

- [ ] **Step 1: 실패하는 테스트 작성**

```ts
test('calls DeepL free endpoint and maps results, skipping empties', async () => {
  const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ translations: [{ text: 'Hello' }] })));
  expect(await translateKoToEn(['안녕', ''], { fetch, apiKey: 'k:fx', mode: 'deepl' })).toEqual(['Hello', '']);
  const [url, init] = fetch.mock.calls[0];
  expect(url).toBe('https://api-free.deepl.com/v2/translate');
  expect(init.headers.Authorization).toBe('DeepL-Auth-Key k:fx');
  expect(JSON.parse(init.body)).toEqual({ text: ['안녕'], source_lang: 'KO', target_lang: 'EN-US' });
});
test('missing key or HTTP error → TranslationUnavailableError', async () => {
  await expect(translateKoToEn(['a'], { apiKey: '', mode: 'deepl' })).rejects.toBeInstanceOf(TranslationUnavailableError);
  const fetch = vi.fn().mockResolvedValue(new Response('quota', { status: 456 }));
  await expect(translateKoToEn(['a'], { fetch, apiKey: 'k:fx', mode: 'deepl' })).rejects.toBeInstanceOf(TranslationUnavailableError);
});
test('fake mode', async () => expect(await translateKoToEn(['집'], { mode: 'fake' })).toEqual(['[EN] 집']));
```

```ts
// admin.spec.ts
test('create listing: Korean → auto translate → edit English → save → visible on /en', async ({ page }) => {
  /* 로그인 → 새 매물 → 필수칸 입력(가격에 "1,500,000") → 자동 번역 → titleEn이 "[EN] ..."인지 확인 → 직접 수정 → 사진 1장 업로드(tests/e2e/fixtures/house.jpg) → 저장
     → 목록에 새 번호가 생기고 마지막 수정자가 a@test.com → /en/listings/{번호}에 수정한 영어 제목이 보인다 */
});
test('second admin edits and becomes last editor', async ({ page }) => { /* b@test.com으로 로그인, 수정, 목록에 b@test.com 표시 */ });
test('validation errors keep input', async ({ page }) => { /* 보증금 "abc" → 오류 표시, 다른 칸 값 유지 */ });
test('status hidden removes from public list', async ({ page }) => { /* 상태 숨김 저장 → /ko/listings에서 사라지고 상세 404 */ });
```

- [ ] **Step 2:** FAIL 확인. **Step 3:** 구현한다. **Step 4:** PASS 확인.
- [ ] **Step 5: 커밋** `feat: admin listing editor with auto translation and photo upload`

---

### Task 10: 관리자 설정 화면 (사무소 정보, 메신저, 환율, OHA 표)

**Files:**
- Create: `src/components/admin/SettingsForm.tsx`, `src/app/admin/(protected)/settings/page.tsx`
- Modify: `src/app/admin/actions.ts`(`saveSettingsAction`), `src/lib/listings/validate.ts`(`parseSettingsForm`)
- Test: `tests/unit/listings/validate.test.ts`에 추가, `tests/e2e/admin.spec.ts`에 추가

**Interfaces:**
- Produces: `parseSettingsForm(fd: FormData): { ok: true; value: SiteSettings } | { ok: false; errors: Record<string, string> }`

OHA 표는 `OHA_RANKS` 전체를 행으로 보여 주고, 각 행에 가족 동반/비동반 USD 칸이 있다(빈 칸은 0). 환율 칸이 비어 있으면 `null`이다. 각 칸 옆에 "OHA 금액이 바뀌면 여기서 고치세요"처럼 짧은 도움말을 붙인다.

- [ ] **Step 1: 실패하는 테스트 작성**

```ts
test('parseSettingsForm: empty rate → null, blank OHA cells → 0, commas ok', () => {
  const r = parseSettingsForm(settingsForm({ krwPerUsd: '', ohaMaxDepositKrw: '5,000,000', 'oha.E-5.with': '1,200', 'oha.E-5.without': '' }));
  expect(r.ok && r.value.krwPerUsd).toBeNull();
  expect(r.ok && r.value.ohaTable.find(x => x.rank === 'E-5')).toEqual({ rank: 'E-5', withDependentsUsd: 1200, withoutDependentsUsd: 0 });
});
test('whatsappNumber keeps digits only and rejects too-short', () => { /* '+82 10-1234-5678' → '821012345678'; '123' → error */ });
test('kakaoChannelUrl must start with https://', () => { /* 'pf.kakao.com/x' → error */ });
```

```ts
test('changing OHA table changes /en rank options', async ({ page }) => { /* E-9 한도 입력 저장 → /en/listings 계급 선택지에 E-9 등장 */ });
test('changing office info updates footer', async ({ page }) => { /* 사무소명 변경 → /ko 푸터에 반영 */ });
```

- [ ] **Step 2:** FAIL 확인. **Step 3:** 구현한다. **Step 4:** PASS 확인. **Step 5: 커밋** `feat: admin settings for office info, messengers, exchange rate, OHA table`

---

### Task 11: Supabase 백엔드

**Files:**
- Create: `supabase/migrations/0001_init.sql`, `src/lib/data/supabase.ts`, `tests/integration/supabase.test.ts`
- Modify: `src/lib/data/index.ts`, `src/lib/auth/index.ts`, `.env.example`, `next.config.ts`(`images.remotePatterns`에 `${SUPABASE_URL}/storage/v1/object/public/**`)

**Interfaces:**
- Consumes: Task 4의 `DataBackend` 인터페이스(그대로 구현)
- Produces: `createSupabaseBackend(opts: { url: string; serviceRoleKey: string }): DataBackend`

DB 설계: `listings` 테이블(`number bigint generated always as identity primary key`, `ListingInput` 필드를 snake_case 컬럼으로, `options text[]`, `photos text[]`, `created_at`/`updated_at timestamptz`, `updated_by text`), `settings` 테이블(`id int primary key check (id = 1)`, `data jsonb not null`), 운영 초기 설정 행 1개(사무소 정보는 빈 문자열, `krwPerUsd: null`, `ohaMaxDepositKrw: 5000000`, OHA 표는 모두 0). 두 테이블 모두 RLS를 켜고 정책은 만들지 않는다. 모든 접근은 서버에서 service role 키로 한다. Storage 버킷 `listing-photos`는 public read다. 파일 이름은 `crypto.randomUUID()` + 확장자다. 인증: `@supabase/ssr`의 `createServerClient`(anon 키, 쿠키)로 `signInWithPassword`를 하고, 로그인한 이메일이 `ADMIN_EMAILS`(쉼표 구분)에 없으면 즉시 로그아웃하고 실패로 처리한다.

- [ ] **Step 1:** 통합 테스트를 작성한다. Task 4의 local 테스트와 같은 시나리오(create 번호 증가, update, 없는 번호 throw, 사진 업로드/삭제, 설정 왕복)를 `createSupabaseBackend`로 돌린다. `SUPABASE_TEST_URL`이 없으면 `describe.skip`한다. 테스트 데이터는 `titleKo`가 `'__test__'`로 시작하게 만들고, `afterAll`에서 지운다.
- [ ] **Step 2:** 구현한다. `npm i @supabase/supabase-js @supabase/ssr`
- [ ] **Step 3:** `npm test`(통합 테스트는 skip)와 `npm run e2e`(local)가 계속 PASS인지 확인한다.
- [ ] **Step 4 (사람 필요):** 사이트 전용 이메일로 Supabase 프로젝트를 만들고, SQL 편집기에서 마이그레이션을 실행한다. 관리자 두 명을 Authentication에서 직접 추가하고, `.env.local`에 키를 넣는다. 그다음 `SUPABASE_TEST_URL=... npm test -- integration`이 PASS인지, `DATA_BACKEND=supabase npm run dev`로 로그인, 매물 등록, 사진 업로드, 공개 페이지 표시를 직접 확인한다.
- [ ] **Step 5: 커밋** `feat: Supabase backend, storage and auth`

---

### Task 12: 넘겨주기 문서와 공개 전 점검표

**Files:**
- Create: `docs/handoff.md`(중개사가 읽을 한국어 안내), `README.md`(개발자용: 설치, 환경변수, 테스트, 배포)
- Modify: `.env.example`(모든 변수에 한 줄 설명)

`docs/handoff.md` 내용: 로그인 방법, 매물 올리기/고치기/숨기기/거래 완료, 자동 번역 후 고치기, 사진 규칙, 설정 화면(사무소 정보, 카카오 채널 링크, WhatsApp 번호, 환율, OHA 표 갱신 시점), 공개 전 점검표(사무소 법정 정보 입력 완료, 메신저 링크 실제 연결 확인, OHA 표 입력, 샘플 매물 없음, `SITE_PUBLIC=true`로 바꾸기, 매물 표시 항목을 중개사가 법 기준으로 최종 확인), 계정 넘기기(사이트 전용 이메일 비밀번호 변경), 문제가 생기면 연락할 곳. 호스팅은 이 단계에서 상업적 이용 가능 여부와 요금을 확인해서 정하고, 그 결과를 README에 적는다(사람이 확인하는 단계).

- [ ] **Step 1:** 문서를 쓴다. **Step 2:** `npm test && npm run e2e && npm run build`가 모두 통과하는지 확인한다. **Step 3: 커밋** `docs: handoff guide for broker and launch checklist`
