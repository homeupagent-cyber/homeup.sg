-- Wrong-password attempts on the Marketing media library (/media-library).
--
-- Used to slow down password guessing: after 5 wrong attempts in a minute
-- from one network, further attempts are refused for that minute. Vercel
-- runs many short-lived copies of the site, so a counter kept in memory
-- would reset constantly; a table works across all of them.
--
-- Stores a one-way hash of the IP address, never the address itself.
-- Rows older than a day are cleared by the login route as it goes.
--
-- RLS on with no policies: only server code using the service role key can
-- read or write it. Safe to run more than once.

create table if not exists public.media_library_login_attempts (
  id          bigint generated always as identity primary key,
  ip_hash     text not null,
  created_at  timestamptz not null default now()
);

create index if not exists media_library_login_attempts_ip_created_idx
  on public.media_library_login_attempts (ip_hash, created_at desc);

alter table public.media_library_login_attempts enable row level security;
revoke all on table public.media_library_login_attempts from anon, authenticated;

-- Check: should return 0 (the table exists and is empty).
select count(*) as attempts from public.media_library_login_attempts;
