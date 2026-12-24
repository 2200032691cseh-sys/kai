# Kai

Kai is a guided skincare product finder. It helps shoppers find products that best fit their skin type, skincare goal, and budget. The chat narrows a fictional catalogue by those requirements, available sizes, and stock, then recommends a matching product and links back to its details.

[Try the live demo](https://kai-rho-coral.vercel.app)

## Chat recommendation demo

A shopper asks for more hydration for dry skin under Rs 2,000. Kai recommends Silver Mist Serum and links to its product page.

![Desktop chat recommending Silver Mist Serum](docs/media/kai-chat-recommendation-desktop.png)

![Mobile chat recommending Silver Mist Serum](docs/media/kai-chat-recommendation-mobile.png)

[Watch the core recommendation flow (WebM)](docs/media/kai-demo.webm). The recording uses a local offline fixture.

## The problem

Shoppers often have to compare products across pages to find one that suits their skin type, goal, and price range. Kai collects those requirements and turns them into a guided product match, with store-backed answers for follow-up questions.

## What it does

- Recommends in-stock products by skin type, skincare goal, and budget, with size and price details.
- Answers product and store questions from catalogue, help, and sample order data.
- Uses Gemini to select a relevant source; the server renders the source's verified content and links to it.
- Screens unsafe or unsupported requests and can record a handoff request.
- Includes a bag, payment review, synthetic order tracking, and a password-protected admin desk.

Ingredient lists are available for product questions. Recommendations do not calculate medical or ingredient compatibility, and Kai is not for medical decisions. Handoffs are recorded for the admin desk; no staffed support reply is promised.

## Run it locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Seed catalogue data is included. To configure optional services, copy `.env.example` to `.env.local` (PowerShell: `Copy-Item .env.example .env.local`).

- `ADMIN_PASSWORD` protects `/admin`; set a fresh random value.
- `GEMINI_API_KEY` enables shopping chat. Set `GEMINI_MODEL` and `GEMINI_FALLBACK` to models available to your project.
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` enable hosted storage and search. Configure them together; see [database and search setup](OPERATIONS.md).

Keep credentials in `.env.local`. It is ignored by Git. Use test credentials and offline mode for local verification; do not point tests at production services.

Run `npm run seed` after changing seed content. Rebuild the vector index when its source changes.

## How it works

1. Guided discovery keeps the shopper's goal, skin type, and budget in `lib/discovery.ts`.
2. Search gathers candidate catalogue and help records from `lib/search.ts`.
3. Gemini selects a source. The server returns the matching store content and source link instead of treating model text as product data.
4. Safety checks, refusal paths, and handoff handling run in the chat flow.

## Tech

- Next.js App Router, React, and TypeScript
- Gemini API for source selection
- Supabase, PostgreSQL, and pgvector for hosted data and semantic retrieval
- PGlite for isolated database checks
- Node test runner, Playwright, Oxlint, and Prettier

The code is grouped by responsibility: `app/` contains routes and UI, `lib/` contains shopping and assistant logic, `content/` contains the demo catalogue, and `tests/` contains unit and browser checks. `package.json` and `package-lock.json` define the dependency set; `.gitignore` excludes local credentials and generated files.

## Verification

```sh
npm run format:check
npm run lint
npm run typecheck
npm run test:db
npm test
npm run build
npm run e2e
npx tsx evaluate.ts ci
node audit.mjs ci
```

The GitHub Actions workflow runs these checks on pushes to `main` and pull requests. On Linux, install Chromium with `npx playwright install --with-deps chromium`; Windows tests use Edge. See [test scope](REPORT.md).

## Lessons and next steps

- Keeping answers tied to a selected source makes prices, ingredients, and instructions easier to verify.
- A stubbed provider makes routing and safety tests repeatable without spending API quota.
- Next: review live model relevance, add retrieval monitoring, set shared traffic limits and data retention, and build a staffed handoff workflow before using real customer data.

The catalogue and tracked orders are synthetic. Checkout stops at payment review: it does not collect payment, place an order, or change stock. Provider outages, quotas, and incorrect source selection remain possible.

## License

[ISC](LICENSE)

[Architecture](DECISIONS.md) · [Operations](OPERATIONS.md) · [Backlog](TASKS.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Changes](CHANGELOG.md)
