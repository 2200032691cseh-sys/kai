-- Kai catalogue only. Does not change chats or existing product data.
begin;
create table if not exists public.kai_products (
  id integer primary key check (id between 0 and 47),
  name text unique not null,
  category text not null,
  skin text not null,
  need text not null,
  description text not null,
  ingredients text not null,
  "use" text not null,
  caution text not null,
  related integer[] not null,
  variants jsonb not null check (jsonb_typeof(variants) = 'array' and jsonb_array_length(variants) > 0),
  revision integer not null default 1 check (revision > 0)
);
alter table public.kai_products enable row level security;
revoke all on public.kai_products from anon, authenticated;
grant select,insert,update on public.kai_products to service_role;
notify pgrst, 'reload schema';
commit;
