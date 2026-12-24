# Verification scope

The required GitHub Actions test job installs the lockfile, audits dependencies, checks formatting, lint, TypeScript, configuration and deterministic content, exercises PostgreSQL with pgvector, builds Next.js and runs browser, accessibility and link checks.

The 50-case CI evaluation calls the serving chat function with an isolated provider fixture. It tests routing and rendering against reference content. It cannot measure Gemini quality. The older answer function remains for historical unit comparisons.

For an approved live evaluation, verify provider quotas first and run `node --env-file=.env.local --import tsx evaluate.ts live`. Review the ignored output manually for relevance, unsupported claims, escalation and latency. Keep customer data out of test prompts. Hosted permissions, backup restoration, distributed limits and real-device performance need independent staging checks.
