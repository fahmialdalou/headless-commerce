# 5. Streamed 404s return 200 with noindex

## Status

Accepted, with a known trade-off

## Context

With Cache Components the prerendered shell is sent first, and sending it fixes the HTTP status at `200`. A product that does not exist is only discovered when the page's data loads, after the shell. Next.js then streams the not-found UI and adds `<meta name="robots" content="noindex">`. This is documented framework behaviour.

## Decision

Accept the soft 404 for unknown product and collection handles. The not-found page renders with `noindex`, and the E2E suite asserts it.

## Alternatives

- **Check the handle in `proxy.ts`** and return a real `404`. This needs the full handle list at the edge on every request, or an external store, and would put a Storefront API call back on the request path that [ADR 1](0001-cache-components-and-partial-prerendering.md) removed.
- **Move the product lookup out of `<Suspense>`.** For unknown handles this blocks the whole response on the API, and newly published products lose their instant App Shell.

## Consequences

Crawlers may report these URLs as soft 404s; `noindex` keeps them out of results. If real `404` status codes become a requirement (analytics, compliance), the proxy check is the place to add it, backed by a handle set refreshed by the same webhook.
