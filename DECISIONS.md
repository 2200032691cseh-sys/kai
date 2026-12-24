# Architecture and decisions

## ADR 001 — Guest storefront

Next.js App Router renders catalogue, product, guide and policy pages on request. Filters are shareable URL parameters. Browser localStorage holds bag and wishlist identifiers. Variant positions stay stable across edits. A revision check protects inventory writes against conflicting updates. PostgreSQL takes precedence over private versioned Storage snapshots. Invalid rows disable review and show a warning. The offline seed catalogue supports isolated tests.

## ADR 002 — Recommendation engine

The client sends structured preferences on follow-ups within a page. Start over clears preferences. The server validates goal, budget and skin type. Discovery chooses an in-stock variant that satisfies the filters and explains the benefit from curated copy. A customer can request another option. No persistent shopper profile is created.

The chat route validates bounded input and handles safety, handoffs and synthetic tracking first. Other messages require Gemini. Guided choices supply a verified next step. Free text adds applicable product and policy context and up to four ranked documents. The model selects the source. Server code renders its current product fields, policy answer or discovery step. A wrong source can still yield an irrelevant response.

## ADR 003 — Versioned retrieval

Gemini Embedding 2 produces 768 values per query. The server queries Supabase pgvector for twelve nearest candidates from the exact corpus version and adds normalized keyword overlap. At this size an exact scan keeps setup simple. Stored identifiers map to checked-in documents. Current catalogue fields replace indexed product facts. Edits may still affect search relevance until the authored index is refreshed.

Private build snapshots provide local cosine search if the RPC fails. If embeddings are unavailable the ranker uses keywords. The model still selects the response. Corpus identity includes model, dimensions and ordered document text and URLs. Chat messages are excluded from the document index.

## ADR 004 — Conversation records

A random session UUID groups turns. Service-role requests persist sanitized messages and feedback. A handoff requires confirmed storage. Local development uses ignored JSON files. API rate limits apply within one process. Multi-instance deployments require an upstream limit.
