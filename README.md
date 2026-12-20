# Velorn — a headless Shopify storefront

A multi-market storefront for a fictional homeware brand, built on Next.js 16 with Cache Components and the Shopify Storefront API. It runs on its own demo catalogue out of the box, and it runs against any Storefront API endpoint once you set one environment variable.

![Product page in the en-GB market](docs/screenshots/product-en-gb.png)

```bash
pnpm install
pnpm build && pnpm start      # http://localhost:3000 — demo catalogue, no account needed
```

Or against Shopify's public test store, without a token:

```bash
SHOPIFY_STORE_DOMAIN=mock.shop pnpm dev
```

## What it shows

- **Four markets, one codebase.** `de-de`, `en-de`, `en-gb`, `en-us`: German and English, EUR, GBP and USD price lists. The market is the root URL segment and becomes Shopify's `@inContext(country, language)`. First-time visitors are redirected by cookie, CDN country and `Accept-Language`.
- **Prerendered catalogue, streamed cart.** Product and collection pages for every market are built ahead of time and cached with tags. Only the cart and sorted listings are rendered per request, inside `<Suspense>`. A signed Shopify webhook invalidates the tags for what changed: one collection, or the product catalogue as a whole.
- **A real Storefront API integration.** Thirteen GraphQL operations, validated against the 2026-07 schema. `pnpm check:shopify` runs every one of them live against [mock.shop](https://mock.shop) with assertions, including the cart moving between countries. There is no SDK; it uses plain `fetch` with an 8 s timeout and typed errors.
- **SEO that matches the markets.** Self-referencing canonicals, `hreflang` for every market plus `x-default`, a sitemap with alternates, `ProductGroup` JSON-LD with one offer per variant in the market currency, and breadcrumbs. Cart and checkout are `noindex`.
- **Accessible by test, not by claim.** axe checks WCAG 2.2 AA on desktop and mobile in CI. Writing those tests found and fixed real contrast failures (3.83:1 muted text).

|                                          |                                                                |                                          |
| ---------------------------------------- | -------------------------------------------------------------- | ---------------------------------------- |
| ![Home](docs/screenshots/home-en-de.png) | ![Collection in German](docs/screenshots/collection-de-de.png) | ![Cart](docs/screenshots/cart-en-de.png) |

## Measured performance

Production build, emulated Pixel 7, 4× CPU slowdown, 150 ms RTT, 1.6 Mbps, median of five runs ([method and caveats](docs/performance.md)):

| Page       | LCP    | CLS | JS     |
| ---------- | ------ | --- | ------ |
| Home       | 480 ms | 0   | 157 KB |
| Collection | 748 ms | 0   | 157 KB |
| Product    | 744 ms | 0   | 164 KB |

These are lab numbers on light demo images, not field data. CI fails the build above LCP 2.5 s, CLS 0.1 or 200 KB of JavaScript.

## Architecture

```mermaid
flowchart LR
  V[Visitor] --> PX[proxy.ts: pick market]
  PX --> PAGE["app/[market]/…"]
  PAGE -- catalogue --> CACHE["'use cache' + cacheTag"]
  PAGE -- cart cookie --> CART[Suspense hole]
  CACHE --> PROV{CommerceProvider}
  CART --> PROV
  PROV --> DEMO[Demo catalogue]
  PROV --> SHOP[Storefront API]
  HOOK[Shopify webhook] --> REV["/api/revalidate (HMAC)"] --> CACHE
```

Details, caching table and failure handling: [docs/architecture.md](docs/architecture.md).

## Decisions worth reading

| Decision                                                                                                       | Short version                                                                      |
| -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [Cache Components with Partial Prerendering](docs/decisions/0001-cache-components-and-partial-prerendering.md) | The Storefront API is not on the request path for catalogue pages.                 |
| [Markets as the root URL segment](docs/decisions/0002-markets-as-root-segment.md)                              | One indexable URL per language and country, read anywhere with `next/root-params`. |
| [One provider interface, demo by default](docs/decisions/0003-commerce-provider-and-demo-mode.md)              | Clone-and-run for reviewers, with the real integration behind the same interface.  |
| [A stateless demo cart](docs/decisions/0004-stateless-demo-cart.md)                                            | The cookie is untrusted input; prices are never read from it.                      |
| [Streamed 404s return 200 with noindex](docs/decisions/0005-soft-404-for-streamed-pages.md)                    | A documented framework trade-off, and where to fix it if real 404s are needed.     |

## Quality checks

```bash
pnpm lint && pnpm typecheck && pnpm format:check
pnpm test          # 43 unit tests: markets, money, demo provider and cart tampering, Shopify contract, webhooks, SEO
pnpm build && pnpm test:e2e   # 27 Playwright tests incl. axe and CSP checks on desktop and mobile
pnpm measure       # lab performance with budgets (needs a running production server on :3100)
pnpm check:shopify # live Storefront API contract check (mock.shop by default)
docker compose up --build   # non-root container, no added capabilities
```

## Configuration

| Variable                          | Purpose                                                                                                     |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `SHOPIFY_STORE_DOMAIN`            | Empty for the demo catalogue; `your-shop.myshopify.com` or `mock.shop` for the Storefront API.              |
| `SHOPIFY_STOREFRONT_ACCESS_TOKEN` | Public Storefront token. Not needed for mock.shop.                                                          |
| `SHOPIFY_WEBHOOK_SECRET`          | Verifies `X-Shopify-Hmac-Sha256` on `/api/revalidate`.                                                      |
| `NEXT_PUBLIC_SITE_URL`            | Absolute origin for canonicals, sitemap and JSON-LD. Read at **build** time, because pages are prerendered. |

## Known limits

- **No real checkout in demo mode.** The checkout button goes to a page that says so. With Shopify connected it goes to Shopify Checkout with the same cart.
- **Unknown products answer `200` with `noindex`**, not `404` ([ADR 5](docs/decisions/0005-soft-404-for-streamed-pages.md)).
- **JavaScript is required.** Cart actions are plain server-action forms, but streamed sections are revealed by a script.
- **The Content Security Policy allows inline scripts.** Nonces would force every page to render per request, which Partial Prerendering does not allow. The policy still blocks scripts and connections to other hosts, plugins, framing, `<base>` and form hijacking; an E2E test fails on any violation during the shopping flow.
- **No search, accounts or customer reviews.** Those are separate Shopify APIs (Customer Account API, Search) and out of scope.
- **Mock.shop returns CAD** regardless of `@inContext`, so its prices are not market-specific. A real store with Markets configured returns market prices.

Velorn is fictional. Product illustrations are generated by `scripts/generate-images.ts`.

## License

MIT
