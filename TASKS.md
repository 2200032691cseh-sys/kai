# Engineering backlog

This file tracks implementation status. GitHub checks provide per-commit evidence.

## Implemented

- KAI-000 and KAI-015 — Repository protections, CI and operating documentation.
- KAI-001 and KAI-004 — Serving-path evaluation and safe test isolation.
- KAI-002 and KAI-003 — Versioned semantic retrieval, fallback and source-based rendering.
- KAI-005 and KAI-008 — Input screening and preference continuity.
- KAI-006, KAI-010 and KAI-014 — Catalogue validation, sold-out totals and one-pass copy updates.
- KAI-007, KAI-011 and KAI-013 — Persistence acknowledgments, sign-out and transcript pagination.
- KAI-009 and KAI-012 — Processing deadline, request limits and per-instance controls.

## Open verification and follow-up

- Verify hosted pgvector installation and corpus import in each target environment.
- Run live model relevance and safety review, measure user-visible latency and test backup recovery before release.
- Establish data retention, shared traffic limits and an appropriate staff access model before accepting real customer information.
- Automate reindexing of persistent catalogue edits and monitor retrieval quality.
