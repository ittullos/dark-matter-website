# Dark Matter website — notes for Claude

Official site + merch store for DARK MATTER (EDM/bass duo). Pages: home/bio, music, tour (Bandsintown),
media, `/merch` (Printful print-on-demand + band-shipped limited runs), `/producer_shop` (digital services),
`/links` (Linktree replacement), `/terms-of-sale`. Repo: GitHub `ittullos/dark-matter-website`.
Planned move to `~/Developer/Apps/DarkMatter/dark-matter-website`.

## Stack
- Next.js 15 (Pages Router), React 19, Tailwind 3, TypeScript. Started from the "headless-dropshipping-starter".
- Snipcart (cart/checkout, Stripe gateway) + Printful API (`printful-request`).
- Netlify hosting via `@netlify/plugin-nextjs` (`netlify.toml`); API routes run as Netlify functions.
- Content as JSON in `content/` (`links.json`, `events.json`, `settings.json`, `merch.json`).
- Decap CMS at `/admin` (`public/admin/`) is effectively dead: Netlify Identity is deprecated. Content edits go through code for now.

## Run / build / deploy
- `npm install`, `cp .env.local.example .env.local`, `npm run dev` (localhost:3000). `npm run build` before committing checkout changes.
- Env var names: `PRINTFUL_API_KEY` (needed at **build time** — `getStaticProps` on `/merch`), `NEXT_PUBLIC_SNIPCART_API_KEY` (test key locally, live key on Netlify). Never copy values from `.env.local` (gitignored).
- Deploy = push/merge to `main`; Netlify builds automatically.

## Key code
- Snipcart webhooks: `src/pages/api/snipcart/{shipping,tax,webhook}.ts` (webhook token verification is on).
- Cart item classification: `src/lib/cart-items.ts` — `dm-…` IDs = self-shipped, producer services = digital (never sent to Printful, non-shippable), everything else = Printful. `src/lib/create-order.ts` builds the Printful order.
- Self-shipped merch: `content/merch.json`, `src/lib/self-merch.ts`, `src/lib/self-shipping.ts`, settings in `src/lib/store-config.ts` (flat rates, per-state sales tax). `/api/merch/[id]` is Snipcart's price/stock crawler; returning 404 blocks sold-out items.
- `/merch` uses ISR (Printful list refreshes every ~10 min, no redeploy needed for new Printful designs).

## Owner decisions (agreed 2026-11-16) and why
- **Cheapest possible infra, fastest to build.** Stay on Netlify; do NOT propose new paid hosting or a separate backend (Render is hobby tier; the owner's Heroku plan is used by another project).
- **Everything in the one Next app**: site + admin + API routes.
- Stay on Snipcart (Stripe). Printful remains source of truth for POD products.
- Self-shipped items: flat-rate shipping, added to the Printful rate in mixed carts; stock enforced via Snipcart crawl validation + Snipcart inventory.
- Future admin (Phase 2): Neon Postgres free tier, Drizzle ORM, NextAuth Google sign-in allowlisted to band emails, hand-built `/admin` with dnd-kit reorder (like pastor4life-web), Cloudinary free tier for uploads, on-demand ISR revalidate on save. Replaces Decap.
- Phases: 1) launch on Netlify after checkout tests, 2) DB + admin, 3) move self-shipped merch into DB, 4) customer accounts later.
  (Phase 3 was pulled forward in a simple JSON-file form so the local-printer run can sell at the announcement.)

## Branches
- `main` = what's live (last: checklist update, 2026-08-12).
- `self-fulfilled-merch` (current) = one commit ahead of `main` (b24b529, 2026-11-16): self-shipped merch + **critical fix** — the old order webhook only forwarded numeric IDs, but real Printful IDs are hex strings, so no Printful order would ever have been created. Pushed to origin, **not merged**; waiting on owner go-ahead.
- `add-images`, `isaac/styling-pt1`: old, already merged into `main`.
- Only commit/push/merge when the owner asks.

## Current status (as of 2026-12-08)
Phase 1 (launch) in progress. Full tracker: `LAUNCH_CHECKLIST.md` — keep it updated rather than duplicating it here.
- Done: domain/DNS/HTTPS, Netlify env vars, webhook security, digital items filtered from Printful, netlify.toml/plugin, content & nav review.
- Not done: Snipcart dashboard config (allowed domains, live key, webhook URLs, Stripe), Printful config check, all checkout testing (section 5), confirming production build/build-time env, real-phone mobile check, limited-run merch setup (section 11), analytics.
- `content/merch.json` holds only an unpublished EXAMPLE product; `store-config.ts` shipping rates ($8 US / $25 intl) are placeholders and sales tax is empty.
- Last working session: 2026-11-16. Nothing has happened in the repo since.

## Next steps / waiting on owner
1. Owner sends limited-run product details (name, description, price, sizes/stock, per-customer limit) + photos (square or 4:5) -> add to `content/merch.json` and `public/merch/`, set `published: true`.
2. Owner decides flat rates (or US-only) and sales-tax states/rates (check with accountant) -> `store-config.ts`.
3. Owner configures Snipcart + Printful dashboards (checklist sections 3–4).
4. On go-ahead: merge `self-fulfilled-merch` -> `main`, deploy, run checkout tests in Snipcart test mode (re-run the Printful order test because of the bug fix), then set Snipcart stock per limited-run size.
5. Post-launch: Phase 2 admin. Owner needs to create Neon project, Cloudinary account, Google OAuth client, and list admin Gmail addresses.
- Known loose ends: `/tour` Bandsintown feed empty vs. events on `/links`; debug `console.log`s in checkout routes (clean up alongside checkout testing only); `npm audit` shows 21 vulns from old pinned deps (review post-launch, don't `--force`).
- Shipping workflow suggested to owner: Pirate Ship for labels, add tracking in Snipcart (emails customer).
