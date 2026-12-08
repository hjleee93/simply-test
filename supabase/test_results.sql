-- 최초 설정: SQL Editor에서 전체 실행
create table if not exists public.test_results (
  id uuid primary key default gen_random_uuid(),
  visitor_id text not null,
  test_slug text not null,
  result_id text not null,
  score integer not null,
  created_at timestamptz not null default now()
);

create index if not exists test_results_visitor_id_idx
  on public.test_results (visitor_id);

alter table public.test_results enable row level security;

drop policy if exists "Anyone can insert test results" on public.test_results;

create policy "Anyone can insert test results"
  on public.test_results
  for insert
  to anon
  with check (true);

-- 앞으로의 저장: 같은 방문자의 최신 결과와 같으면 행을 만들지 않는다.
-- 직접 insert 를 그대로 써도 적용된다. 결과가 달라진 재시험만 새 행이 된다.
-- 이미 테이블이 있으면 아래 함수와 트리거만 SQL Editor에서 실행한다.
create or replace function public.skip_same_latest_test_result()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  latest_result text;
  latest_score integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(new.visitor_id || ':' || new.test_slug, 0));

  select result_id, score
    into latest_result, latest_score
  from public.test_results
  where visitor_id = new.visitor_id
    and test_slug = new.test_slug
  order by created_at desc, id desc
  limit 1;

  if found and latest_result = new.result_id and latest_score = new.score then
    return null;
  end if;

  return new;
end;
$$;

revoke all on function public.skip_same_latest_test_result() from public;

drop trigger if exists test_results_skip_same_latest on public.test_results;
create trigger test_results_skip_same_latest
  before insert on public.test_results
  for each row
  execute function public.skip_same_latest_test_result();

-- 이미 테이블을 만든 경우: 아래만 실행
-- alter table public.test_results add column if not exists visitor_id text;
-- update public.test_results set visitor_id = 'unknown' where visitor_id is null;
-- alter table public.test_results alter column visitor_id set not null;
-- create index if not exists test_results_visitor_id_idx on public.test_results (visitor_id);
