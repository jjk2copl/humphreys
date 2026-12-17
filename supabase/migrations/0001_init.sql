-- 캠프 험프리스 매물 사이트 초기 스키마.
-- Supabase 대시보드 > SQL Editor에 붙여 넣고 한 번 실행한다.
-- 모든 접근은 서버에서 Secret 키(sb_secret_)로 한다. RLS를 켜고 정책을 만들지 않아 브라우저(Publishable 키)로는 읽거나 쓸 수 없다.

create table if not exists public.listings (
  number bigint generated always as identity primary key,
  deal_type text not null check (deal_type in ('monthly', 'jeonse', 'sale')),
  status text not null check (status in ('published', 'hidden', 'completed')),
  show_on_english boolean not null default false,
  deposit_krw bigint not null check (deposit_krw >= 0),
  monthly_rent_krw bigint check (monthly_rent_krw >= 0),
  monthly_rent_usd integer check (monthly_rent_usd >= 0),
  price_krw bigint check (price_krw >= 0),
  maintenance_fee_krw bigint not null default 0 check (maintenance_fee_krw >= 0),
  exclusive_area_m2 numeric(8, 2) not null,
  supply_area_m2 numeric(8, 2),
  rooms integer not null,
  bathrooms integer not null,
  floor integer not null,
  total_floors integer not null,
  building_type text not null,
  approval_date text not null,          -- YYYY-MM-DD (사용승인일)
  direction text not null,
  parking_spaces integer not null default 0,
  neighborhood_ko text not null,
  neighborhood_en text not null default '',
  exact_address text not null,          -- 관리자 전용. 공개 페이지에 절대 노출하지 않는다.
  lat double precision not null,
  lng double precision not null,
  nearest_gate text not null,
  minutes_to_gate integer not null,
  available_from text not null default '', -- YYYY-MM-DD, '' = 즉시 입주
  options text[] not null default '{}',
  photos text[] not null default '{}',
  title_ko text not null,
  title_en text not null default '',
  description_ko text not null,
  description_en text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text not null
);

create table if not exists public.settings (
  id integer primary key check (id = 1),
  data jsonb not null
);

alter table public.listings enable row level security;
alter table public.settings enable row level security;

-- 운영 초기 설정: 사무소 정보는 비어 있고, 환율 미설정, OHA 표는 모두 0(중개사가 입력).
insert into public.settings (id, data) values (1, jsonb_build_object(
  'officeName', '', 'officeAddress', '', 'registrationNumber', '', 'brokerName', '',
  'phone', '', 'email', '', 'kakaoChannelUrl', '', 'whatsappNumber', '',
  'krwPerUsd', null, 'ohaMaxDepositKrw', 5000000,
  'ohaTable', (
    select jsonb_agg(jsonb_build_object('rank', r, 'withDependentsUsd', 0, 'withoutDependentsUsd', 0) order by ord)
    from unnest(array['E-1','E-2','E-3','E-4','E-5','E-6','E-7','E-8','E-9','W-1','W-2','W-3','W-4','W-5','O-1','O-2','O-3','O-4','O-5','O-6','O-7']) with ordinality as t(r, ord)
  )
)) on conflict (id) do nothing;

-- 사진 저장소: 누구나 볼 수 있고, 올리기/지우기는 서버(Secret 키)만 한다.
insert into storage.buckets (id, name, public) values ('listing-photos', 'listing-photos', true)
on conflict (id) do nothing;
