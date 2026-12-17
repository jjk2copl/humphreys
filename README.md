# 험프리스 하우징 (Humphreys Housing)

캠프 험프리스(평택) 근처 매물을 한국어와 영어로 보여 주는 사이트입니다. 사이트를 운영하는 중개사가 읽을 안내서는 [docs/handoff.md](docs/handoff.md)에 있습니다.

- 공개 사이트: `/ko`, `/en`. 첫 방문 때 브라우저 언어에 따라 자동으로 이동합니다.
- 관리자 화면: `/admin`(한국어 전용). 매물 등록·수정, 자동 번역, 사진, 설정을 다룹니다.
- 설계: [docs/superpowers/specs/2026-12-17-humphreys-realestate-design.md](docs/superpowers/specs/2026-12-17-humphreys-realestate-design.md)
- 구현 계획: [docs/superpowers/plans/2026-12-17-humphreys-realestate.md](docs/superpowers/plans/2026-12-17-humphreys-realestate.md)

## 기술 구성

Next.js 16(App Router, cacheComponents), TypeScript, Tailwind CSS 4, react-leaflet(OpenStreetMap), Supabase(DB, 사진 저장, 로그인), DeepL(자동 번역), Vitest와 Playwright(테스트).

데이터 저장 방식은 환경변수 `DATA_BACKEND`로 고릅니다.
- `local`(기본): `.data/<폴더>/store.json`과 `public/uploads-dev/<폴더>`에 저장합니다. 처음 실행하면 "(샘플)" 매물 8건과 샘플 설정이 들어갑니다. 외부 계정은 필요 없습니다.
- `supabase`: 운영용입니다. 아래 "운영 준비"를 보세요.

## 개발

```bash
npm install
cp .env.example .env.local   # 값 채우기: 최소 SESSION_SECRET, ADMIN_ACCOUNTS
npm run dev                  # http://localhost:3000
```

| 명령 | 하는 일 |
|---|---|
| `npm test` | 단위 테스트(Vitest). Supabase 통합 테스트는 `SUPABASE_TEST_*`가 있을 때만 실행 |
| `npm run e2e` | 브라우저 테스트(Playwright, 포트 3100, `.data/e2e`를 지우고 샘플 데이터로 시작) |
| `npm run build` | 운영 빌드 |

모든 환경변수 설명은 [.env.example](.env.example)에 있습니다.

## 지켜야 할 규칙

- 공개 페이지는 반드시 `toPublicListing()`을 거친 데이터만 씁니다. 작성자(`updatedBy`)와 정확한 좌표는 공개 HTML에 들어가면 안 됩니다.
- 공개 사이트 문구는 `src/i18n/ko.ts`와 `src/i18n/en.ts`에 둡니다. 두 파일의 키 구조는 같아야 합니다(테스트로 확인합니다).
- 한국어 화면에는 카카오톡 버튼만, 영어 화면에는 WhatsApp 버튼만 띄웁니다.
- 관리자 server action은 첫 줄에서 `requireAdmin()`을 부릅니다. layout의 보호는 action에 적용되지 않기 때문입니다.
- 데이터를 읽는 페이지는 `loadData()`를 쓰고 `export const instant = false`를 둡니다. 없는 매물은 `notFound()`로 "찾을 수 없음" 화면과 noindex를 보여 줍니다. cacheComponents는 화면 틀을 먼저 보내므로 운영 모드의 HTTP 상태는 200입니다(개발 모드는 404). 테스트는 상태 코드가 아니라 화면과 noindex로 확인합니다.
- `SITE_PUBLIC=true`가 아니면 모든 페이지가 noindex이고 robots.txt가 전체를 막습니다.

## 운영 준비(사람이 해야 하는 일)

1. 사이트 전용 이메일을 만들고, 그 이메일로 Supabase, 호스팅, DeepL에 가입합니다.
2. Supabase 프로젝트의 SQL Editor에서 [supabase/migrations/0001_init.sql](supabase/migrations/0001_init.sql), [0002_grant_server_access.sql](supabase/migrations/0002_grant_server_access.sql), [0003_simplify_listing_form.sql](supabase/migrations/0003_simplify_listing_form.sql)을 차례로 실행합니다.
3. Supabase > Authentication > Users에서 관리자 두 명(의뢰인, 중개사)을 직접 추가합니다. 가입 페이지는 없습니다.
4. 호스팅 환경변수에 `DATA_BACKEND=supabase`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `ADMIN_EMAILS`, `DEEPL_API_KEY`를 넣습니다. `SITE_PUBLIC`은 공개 전까지 비워 둡니다.
5. (선택) 테스트용 Supabase 프로젝트에서 `SUPABASE_TEST_URL=... SUPABASE_TEST_SECRET_KEY=... npm test -- integration`을 실행합니다.

### 호스팅 선택(미정)

상업용 사이트이므로 **상업적 이용이 허용되는 요금제**를 골라야 합니다. Next.js 16을 Node.js 런타임으로 실행할 수 있어야 합니다. 서비스별 무료 요금제의 상업적 이용 조건과 가격은 자주 바뀌니, 가입할 때 약관을 직접 확인하고 결과를 여기에 적어 주세요.

- 선택한 곳:
- 요금제와 월 비용:
- 확인한 날짜:

local 방식은 파일에 저장하므로 운영 서버에서는 쓰지 않습니다(서버를 다시 시작하거나 여러 대로 늘리면 데이터가 사라질 수 있습니다).
