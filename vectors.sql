begin;
create schema if not exists extensions;
create extension if not exists vector with schema extensions;
set local search_path = pg_catalog, extensions, public;
create table if not exists public.kai_vectors (
  corpus text not null,
  doc_id integer not null check (doc_id>=0),
  embedding vector(768) not null,
  primary key(corpus,doc_id)
);
alter table public.kai_vectors enable row level security;
revoke all on public.kai_vectors from public,anon,authenticated;
grant select,insert,update on public.kai_vectors to service_role;
create or replace function public.kai_match(version_key text, query_vector vector)
returns table(doc_id integer, similarity double precision)
language sql stable security invoker set search_path=pg_catalog,extensions,public as $$
  select v.doc_id, 1-(v.embedding <=> query_vector)
  from public.kai_vectors v where v.corpus=version_key
  order by v.embedding <=> query_vector, v.doc_id limit 12
$$;
revoke all on function public.kai_match(text,vector) from public,anon,authenticated;
grant execute on function public.kai_match(text,vector) to service_role;
notify pgrst,'reload schema';
commit;
