-- 사이트 서버(Secret 키 = service_role)가 매물/설정 표를 읽고 쓸 수 있게 권한을 준다.
-- 최근 Supabase 프로젝트는 SQL로 만든 표에 권한을 자동으로 주지 않는다.
-- 브라우저용 키(Publishable 키 = anon, authenticated)에는 권한을 주지 않는다.
-- 0001_init.sql 다음에 SQL Editor에서 한 번 실행한다.

grant usage on schema public to service_role;
grant select, insert, update, delete on table public.listings, public.settings to service_role;
grant usage, select on all sequences in schema public to service_role;
