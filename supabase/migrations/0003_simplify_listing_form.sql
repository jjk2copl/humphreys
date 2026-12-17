-- 매물 입력 간소화 (2026-12-17).
-- 1) 입력 화면에서 뺀 항목의 컬럼을 지운다. 이미 저장된 그 항목의 값도 함께 지워진다.
-- 2) 필수 항목을 없앤다: 숫자는 비우면 null, 글은 비우면 ''.
-- Supabase 대시보드 > SQL Editor에 붙여 넣고 한 번 실행한다(0001, 0002를 실행한 뒤).

alter table public.listings
  drop column if exists supply_area_m2,
  drop column if exists floor,
  drop column if exists total_floors,
  drop column if exists direction,
  drop column if exists parking_spaces,
  drop column if exists approval_date,
  drop column if exists available_from,
  drop column if exists options,
  drop column if exists exact_address,
  drop column if exists nearest_gate,
  drop column if exists minutes_to_gate;

alter table public.listings
  alter column deposit_krw drop not null,
  alter column maintenance_fee_krw drop not null,
  alter column maintenance_fee_krw drop default,
  alter column exclusive_area_m2 drop not null,
  alter column rooms drop not null,
  alter column bathrooms drop not null,
  alter column lat drop not null,
  alter column lng drop not null,
  alter column neighborhood_ko set default '',
  alter column title_ko set default '',
  alter column description_ko set default '';
