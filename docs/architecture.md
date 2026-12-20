# Architecture

## Request flow

```mermaid
flowchart LR
  V[Visitor] --> P[proxy.ts<br/>market redirect]
  P --> L["app/[market] layout<br/>root param: market"]
  L --> SHELL[Prerendered shell<br/>header, product, prices]
  L --> HOLE[Suspense holes<br/>cart count, cart page, sort]
  SHELL --> C["'use cache' data layer<br/>cacheTag: products, product:handle"]
  HOLE --> CK[cart cookie]
  C --> PROV{CommerceProvider}
  CK --> PROV
  PROV --> DEMO[Demo catalogue<br/>in-process]
  PROV --> SF[Shopify Storefront API<br/>@inContext country, language]
  WH[Shopify webhook] --> RV["/api/revalidate<br/>HMAC check"] --> TAG["revalidateTag(tag, 'max')"]
  TAG -. marks stale .-> C
```

## Layers

| Layer     | Files                                                      | Responsibility                                                                                                                                            |
| --------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Routing   | `src/proxy.ts`, `src/app/[market]/**`                      | Pick a market, render pages, keep per-visitor reads inside `<Suspense>`.                                                                                  |
| Data      | `src/lib/commerce/index.ts`                                | The only place with `'use cache'`, lifetimes and tags. Pages never call a provider directly for catalogue data.                                           |
| Providers | `src/lib/commerce/{demo,shopify}`                          | Implement `CommerceProvider`. Shopify maps GraphQL responses to the shared types; the demo builds them from a typed catalogue.                            |
| Cart      | `src/lib/cart/*`                                           | Cookie handling and server actions. Inputs from forms are validated; the market comes from a hidden field because server actions cannot read root params. |
| SEO       | `src/lib/seo`, `sitemap.ts`, `robots.ts`, JSON-LD in pages | Canonical, hreflang, `ProductGroup` with per-variant offers, breadcrumbs, organisation.                                                                   |

## What is cached and what is not

| Data                       | Where it is read              | Cached              | Invalidated by                                      |
| -------------------------- | ----------------------------- | ------------------- | --------------------------------------------------- |
| Collections and navigation | layout, home, collection page | yes, hours          | `collections/*` webhooks                            |
| Product, recommendations   | product page                  | yes, hours          | `products/*` and `inventory_levels/update` webhooks |
| Sorted listing             | collection page, request time | data yes, render no | as above                                            |
| Cart                       | header count, cart page       | no                  | every cart action calls `refresh()`                 |

## Failure handling

| Failure                          | Behaviour                                                                                                                                                                             |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Storefront API down during build | The build fails. A storefront that would deploy empty is worse than a failed deploy.                                                                                                  |
| Storefront API down at runtime   | Cached pages keep serving. Uncached page reads hit the route's error boundary with a retry button; the navigation renders without collections; `global-error` covers the root layout. |
| Cart API error                   | Add, update and remove report errors in a live region; the page stays usable. A cart that cannot be read is shown as unavailable, never as empty, and is never replaced by a new one. |
| Invalid webhook signature        | `401`, nothing invalidated. Missing secret → `503` so a misconfiguration is visible.                                                                                                  |
| Unknown product handle           | Not-found page with `noindex` and status 200 ([ADR 5](decisions/0005-soft-404-for-streamed-pages.md)).                                                                                |

## Decisions

1. [Cache Components with Partial Prerendering](decisions/0001-cache-components-and-partial-prerendering.md)
2. [Markets as the root URL segment](decisions/0002-markets-as-root-segment.md)
3. [One provider interface, a demo catalogue as the default](decisions/0003-commerce-provider-and-demo-mode.md)
4. [A stateless demo cart in a cookie](decisions/0004-stateless-demo-cart.md)
5. [Streamed 404s return 200 with noindex](decisions/0005-soft-404-for-streamed-pages.md)

## Running more than one instance

The cart needs no shared state, but the cache does. `revalidateTag` invalidates the cache of the instance that received the webhook; with the default in-memory and file-system cache, other instances keep serving their copy until it expires. Before scaling out, configure a shared cache handler (for example Redis) so a webhook reaches every instance. Regenerated pages are written to `.next/`, which is why the container's file system is writable.
