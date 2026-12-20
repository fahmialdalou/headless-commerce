# Security

## Reporting

Please report vulnerabilities privately through [GitHub security advisories](https://github.com/fahmialdalou/headless-commerce/security/advisories/new), not in public issues. Expect a first response within a week.

## Model

| Input                             | Trust                    | Handling                                                                                                                                                                                                                                              |
| --------------------------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cart cookie                       | Untrusted                | `httpOnly`, `SameSite=Lax`, `Secure` in production. Demo cart ids are decoded defensively: unknown variants and bad quantities are dropped, quantities capped, prices never read from the cookie. Shopify cart ids are opaque and checked by Shopify. |
| Server action form fields         | Untrusted                | Length-limited, quantity must be an integer from 0 to 20, the market must be a known slug.                                                                                                                                                            |
| Webhook requests                  | Untrusted until verified | HMAC-SHA256 over the raw body, compared in constant time; 1 MB limit enforced while streaming the body, so chunked uploads cannot bypass it; only known topics map to cache tags.                                                                     |
| `SHOPIFY_STOREFRONT_ACCESS_TOKEN` | Public by design         | Shopify's Storefront token is meant for client-side use; it is still kept server-side here.                                                                                                                                                           |
| `SHOPIFY_WEBHOOK_SECRET`          | Secret                   | Server-only environment variable; never sent to the browser.                                                                                                                                                                                          |
| Product HTML (`descriptionHtml`)  | Merchant-controlled      | Rendered as HTML, as Shopify themes do. If merchants are not trusted, sanitise it before rendering.                                                                                                                                                   |

JSON-LD is serialised with `<` escaped, so product text cannot close the script tag. Response headers set a Content Security Policy (`default-src 'self'`, no plugins, no framing, same-origin connections and form targets; inline scripts allowed because pages are prerendered, see the README), `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` and `Permissions-Policy`. The container runs as a non-root user with a read-only filesystem.
