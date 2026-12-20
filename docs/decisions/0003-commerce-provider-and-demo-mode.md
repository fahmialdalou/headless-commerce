# 3. One provider interface, a demo catalogue as the default

## Status

Accepted

## Context

A reviewer should be able to clone the repository and see a working shop in a minute, without a Shopify account or API token. At the same time, the Shopify integration has to be real, not a mock that only looks like it.

## Decision

`CommerceProvider` (`src/lib/commerce/types.ts`) is the only thing pages know about. There are two implementations:

- **Demo** (`src/lib/commerce/demo`): a fictional brand with ten products in English and German, per-currency price lists like Shopify Markets, sold-out variants and sale prices.
- **Shopify** (`src/lib/commerce/shopify`): Storefront API 2026-07 over plain `fetch`. All eleven operations were validated against the Storefront schema, and `pnpm check:shopify` runs them against a live endpoint ([mock.shop](https://mock.shop) by default, which needs no token).

`SHOPIFY_STORE_DOMAIN` picks the provider at start-up.

## Alternatives

- **Hydrogen or the Shopify SDKs.** They are a good choice for a Shopify-only team, but they hide the GraphQL and cart mechanics this project is meant to show, and would tie the demo mode to Shopify.
- **A GraphQL code generator.** It gives typed responses, but adds a build step and a schema download. The hand-written response types are small and covered by contract tests.

## Consequences

- The demo cannot drift silently from the Shopify shape, because both providers satisfy the same TypeScript interface and the E2E suite runs against the demo.
- Running against mock.shop found a real bug: the image allow-list only covered `/s/files/**` on `cdn.shopify.com`, but the CDN uses other paths too.
