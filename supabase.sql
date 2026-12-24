create table if not exists public.chats (
 id uuid primary key, session uuid not null, q text not null, a text not null, url text,
 unknown boolean, summary text, feedback int, ms int, time timestamptz, tag text
);
alter table public.chats enable row level security;
revoke all on public.chats from anon, authenticated;
grant select, insert, update, delete on public.chats to service_role;
