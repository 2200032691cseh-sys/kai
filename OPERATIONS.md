# Operations

## Database and recommendation index

1. Use a separate Supabase project for staging. Run supabase.sql, catalogue.sql and [vectors.sql](vectors.sql) in the SQL Editor. On an existing chat and catalogue installation only the vector migration is needed. The service key alone cannot install extensions.
2. Set the server variables from .env.example. On a new installation run `node --env-file=.env.local --import tsx migrate.ts` to seed missing products. Verify inventory under /admin. Never seed over an unreviewed recovery.
3. Run `node --env-file=.env.local snapshot.mjs` to restore a matching private cache. If no matching snapshot exists, check quota before generating missing vectors with `node --env-file=.env.local index.mjs --embed`. Only authored documents go into this cache.
4. Run `node vectors.mjs local` for a local PostgreSQL verification database in .local/pgvector. Run `node --env-file=.env.local vectors.mjs publish` for hosted upsert and a known nearest-neighbor query. Publish a new private recovery snapshot with `node --env-file=.env.local snapshot.mjs publish`. Objects are keyed by corpus digest.
5. Verify the service role can match the new corpus and that anonymous access is denied. A successful chat alone cannot distinguish fallback from hosted retrieval.

## Deployment

Use a Node 24 Next.js runtime with npm ci and npm run build. Supply server-only credentials in the target environment. The build restores private vectors when credentials are available. Never give production secrets to pull requests. Review provider access, data retention, regional eligibility, cost limits and rate limiting before opening access. Require explicit release approval. Verify catalogue freshness, a grounded answer, order mismatch, a persisted handoff, feedback and admin sign-out.

## Recovery

If inventory or logs become unavailable, stop edits and check project status. Restore the last verified backup into a separate project. Compare product IDs, revisions, sizes and conversation counts before an approved cutover. Use the previous reviewed commit and matching index to recover search. Reapply additive migrations in staging and rerun the verification suite. Keep backups encrypted outside Git. Never clear shared logs to remove test records.
