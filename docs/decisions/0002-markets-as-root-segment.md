# 2. Markets as the root URL segment

## Status

Accepted

## Context

The shop sells in Germany (German and English), the United Kingdom and the United States, with prices set per currency rather than converted. Search engines need one URL per language and country, and Shopify needs the country and language on every query to return the right prices and translations.

## Decision

- A market is `language-country` (`de-de`, `en-de`, `en-gb`, `en-us`) and is the first URL segment: `/de-de/products/arc-stoneware-mug`. It is the root layout's segment, so any server component reads it with `next/root-params` instead of prop drilling.
- `proxy.ts` sends visitors without a market prefix to one: the `market` cookie first (an explicit earlier choice), then the CDN country header, then `Accept-Language`. The redirect is `307` with `Vary: Accept-Language, Cookie`.
- Every page declares a self-referencing canonical plus `hreflang` alternates for all markets and an `x-default`.
- The market becomes Shopify's `@inContext(country:, language:)` and the cart's `buyerIdentity.countryCode`.

## Alternatives

- **Domains per country** (`velorn.de`, `velorn.co.uk`): better for local trust, but needs DNS and certificates per market and is overkill for a demo.
- **Cookie-only locale**: one URL, but search engines would only ever index one language.
- **Language-only segment** (`/de`, `/en`): cannot express "English, priced in GBP".

## Consequences

- Unknown first segments are redirected under a market by the proxy. Paths the proxy skips (assets) can still reach the root layout with a bogus market; it calls `notFound()`, and `global-not-found.tsx` renders the 404 because a dynamic root layout cannot compose one.
- Adding a market is one entry in `src/lib/markets.ts` plus a price list in the catalogue.
