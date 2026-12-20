# 4. A stateless demo cart in a cookie

## Status

Accepted

## Context

With Shopify, the cart lives at Shopify and the storefront only stores its id in a cookie. The demo needs a cart with the same behaviour, but without a database, so it runs anywhere, including several server instances or a read-only container.

## Decision

The demo cart id encodes its lines (`demo-cart:` plus base64url JSON of `[variantId, quantity]` pairs). The storefront stores it in an `httpOnly`, `SameSite=Lax` cookie exactly as it stores a Shopify cart id. Totals are recomputed from the catalogue on every read, in the current market's currency.

## Consequences

- The cookie is untrusted input. Decoding drops unknown variants, non-positive or non-integer quantities and any non-array payload, and caps each line at 20. A visitor can only "forge" a cart they could have built by clicking.
- Prices are never read from the cookie, so tampering cannot change what an item costs.
- The cart follows the visitor across markets and is re-priced in the new currency, which is also what Shopify does with `@inContext`.
- Cart ids grow with the number of lines. That is fine for a demo; a production demo backend would store carts server-side.
