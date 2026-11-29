create table if not exists public.diaries (
  id bigint primary key generated always as identity,
  content text not null check (length(trim(content)) > 0),
  emotion text not null check (emotion in ('joy', 'calm', 'sad', 'angry', 'anxious')),
  created_at timestamptz not null default now()
);

grant select, insert, delete on public.diaries to anon;
alter table public.diaries enable row level security;

create policy "anyone can read diaries"
  on public.diaries for select to anon using (true);

create policy "anyone can insert diaries"
  on public.diaries for insert to anon with check (true);

create policy "anyone can delete diaries"
  on public.diaries for delete to anon using (true);
