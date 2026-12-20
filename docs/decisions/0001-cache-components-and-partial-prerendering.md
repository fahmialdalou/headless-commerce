# 1. Cache Components with Partial Prerendering

## Status

Accepted

## Context

A storefront mixes content that changes rarely (products, collections, prices per market) with content that changes per visitor (the cart). The classic choice is between static generation, which goes stale and cannot show a cart count, and server rendering every request, which makes Time to First Byte depend on the commerce API.

## Decision

Use Next.js 16 Cache Components (`cacheComponents: true`) with Partial Prefetching:

- Every catalogue read goes through a `'use cache'` function in `src/lib/commerce/index.ts` with `cacheLife('hours')` and tags (`products`, `product:<handle>`, `collections`, `collection:<handle>`).
- The cart reads a cookie, so it sits inside `<Suspense>` and streams after the prerendered shell.
- Pages for known products and collections are prerendered for every market at build time. Pages for products created later get an App Shell immediately (the `params` read is inside `<Suspense>`) and are cached after the first visit.
- A Shopify webhook calls `revalidateTag(tag, 'max')`, so edits show up without a redeploy and visitors keep getting stale-while-revalidate responses.

## Consequences

- Product pages are served from the prerender cache; the Storefront API is not on the request path for catalogue content.
- Every cached read must take serialisable arguments. Markets are passed by slug, not as objects.
- `revalidateTag` with `'max'` means the first visitor after an edit still sees the old page while it regenerates. Price changes are therefore eventually consistent; checkout always recalculates.
- See [ADR 5](0005-soft-404-for-streamed-pages.md) for the effect on HTTP status codes.
