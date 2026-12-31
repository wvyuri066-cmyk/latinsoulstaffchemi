-- 라틴소울 운영진 팀빌딩 테스트: 결과 저장 테이블
-- Supabase 대시보드 > SQL Editor 에 전체를 붙여넣고 실행하세요. 여러 번 실행해도 안전합니다.

create table if not exists public.ls_results (
  id              text primary key check (char_length(id) between 1 and 80),
  nickname        text not null check (char_length(nickname) between 1 and 12),
  normalized_name text not null,
  code            text not null check (char_length(code) between 10 and 600),
  created_at      timestamptz not null default now()
);

create index if not exists ls_results_normalized_name_idx
  on public.ls_results (normalized_name);

alter table public.ls_results enable row level security;

-- 주의: 로그인 없는 내부용 앱이라 anon 키를 가진 사람(= 배포 주소를 아는 사람)은
-- 누구나 조회·추가·수정·삭제할 수 있습니다. 닉네임과 테스트 응답 외의 정보는 넣지 마세요.
drop policy if exists "ls_results anon select" on public.ls_results;
drop policy if exists "ls_results anon insert" on public.ls_results;
drop policy if exists "ls_results anon update" on public.ls_results;
drop policy if exists "ls_results anon delete" on public.ls_results;

create policy "ls_results anon select" on public.ls_results for select to anon using (true);
create policy "ls_results anon insert" on public.ls_results for insert to anon with check (true);
create policy "ls_results anon update" on public.ls_results for update to anon using (true) with check (true);
create policy "ls_results anon delete" on public.ls_results for delete to anon using (true);

grant select, insert, update, delete on public.ls_results to anon;

-- 실시간 구독 활성화
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'ls_results'
  ) then
    alter publication supabase_realtime add table public.ls_results;
  end if;
end $$;
