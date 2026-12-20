# 4. A stateless demo cart in a cookie

## Status

Accepted

## Context

With Shopify, the cart lives at Shopify and the storefront only stores its id in a cookie. The demo needs a cart with the same behaviour, but without a database, so it needs no shared state between server instances.

## Decision

The demo cart id encodes its lines (`demo-cart:` plus base64url JSON of `[variantId, quantity]` pairs). The storefront stores it in an `httpOnly`, `SameSite=Lax` cookie exactly as it stores a Shopify cart id. Totals are recomputed from the catalogue on every read, in the current market's currency.

## Consequences

- The cookie is untrusted input. Decoding drops unknown variants, non-positive or non-integer quantities and any non-array payload, and caps each line at 20. A visitor can only "forge" a cart they could have built by clicking.
- Prices are never read from the cookie, so tampering cannot change what an item costs.
- The cart follows the visitor across markets and is re-priced in the new currency. With Shopify this needs an explicit step: `@inContext` does not re-price an existing cart, so reading it from another market calls `cartBuyerIdentityUpdate` with the new country.
- A forged cookie is normalised on read: duplicate lines are merged, quantities capped, sold-out and unknown variants dropped.
- Cart ids grow with the number of lines. That is fine for a demo; a production demo backend would store carts server-side.
