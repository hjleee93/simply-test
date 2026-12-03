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

-- 같은 방문자가 같은 테스트의 같은 결과를 다시 열면 행을 추가하지 않는다.
-- 결과가 바뀐 재시험만 새 행이 된다. 비율 집계는 방문자별 최신 행만 본다.
-- 이미 테이블이 있으면 이 함수만 SQL Editor에서 실행한다.
create or replace function public.record_test_result(
  p_visitor_id text,
  p_test_slug text,
  p_result_id text,
  p_score integer
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_visitor_id is null or char_length(p_visitor_id) < 8 or char_length(p_visitor_id) > 80
     or p_test_slug is null or p_test_slug !~ '^[a-z0-9-]{1,80}$'
     or p_result_id is null or char_length(p_result_id) < 1 or char_length(p_result_id) > 80
     or p_score is null or p_score < 0 or p_score > 100 then
    return;
  end if;

  if exists (
    select 1
    from (
      select result_id, score
      from public.test_results
      where visitor_id = p_visitor_id and test_slug = p_test_slug
      order by created_at desc
      limit 1
    ) latest
    where latest.result_id = p_result_id and latest.score = p_score
  ) then
    return;
  end if;

  insert into public.test_results (visitor_id, test_slug, result_id, score)
  values (p_visitor_id, p_test_slug, p_result_id, p_score);
end;
$$;

revoke all on function public.record_test_result(text, text, text, integer) from public;
grant execute on function public.record_test_result(text, text, text, integer) to anon;

-- 이미 테이블을 만든 경우: 아래만 실행
-- alter table public.test_results add column if not exists visitor_id text;
-- update public.test_results set visitor_id = 'unknown' where visitor_id is null;
-- alter table public.test_results alter column visitor_id set not null;
-- create index if not exists test_results_visitor_id_idx on public.test_results (visitor_id);
