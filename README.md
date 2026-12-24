# Kai

Kai helps guest shoppers choose skincare by goal, skin type, available sizes and budget. The Next.js storefront renders current catalogue pages on request. Its support assistant retrieves shop information, asks Gemini to select a source and renders verified content. A password-protected desk groups messages by session and supports inventory edits.

## Local development

Use Node 24 and npm. Run `npm ci`, then `npm run dev` and open [localhost](http://localhost:3000). A fresh checkout uses seed products. Installation creates an empty local vector cache. Copy .env.example to .env.local to configure optional services. Keep all keys server-side.

- Set ADMIN_PASSWORD for /admin. Use a fresh random value.
- Set GEMINI_API_KEY for shopping chat. Set GEMINI_MODEL and GEMINI_FALLBACK to models available to your project. Safety, handoff and sample tracking are handled before model calls.
- Configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY together. Follow [database and search setup](OPERATIONS.md) before enabling hosted services.
- Run `npm run seed` after changing seed content. Rebuild the vector index when its source changes.

## Verification

Run `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:db` and `npm run build`. Install Chromium with `npx playwright install chromium` on Linux. Windows tests use Edge. Run `npm run e2e`, `npx tsx evaluate.ts ci` and `node audit.mjs ci` in order. See [test scope](REPORT.md).

## Current limits

Checkout ends at payment review. No funds move, no order is placed and stock is unchanged. Tracking uses synthetic orders. Handoffs create dashboard records without a staffed response. The catalogue contains fictional product descriptions. Do not use chat for medical decisions or send personal information. Provider quotas, network failures and incorrect source selection remain possible.

[Architecture and decisions](DECISIONS.md) · [Deployment and recovery](OPERATIONS.md) · [Backlog](TASKS.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Changes](CHANGELOG.md)
