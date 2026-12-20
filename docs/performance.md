# Performance

## Measured (lab)

`pnpm measure` loads each page five times in Chromium through Playwright and reports the median. It emulates a Pixel 7 with a 4× CPU slowdown, 150 ms round trip and 1.6 Mbps download, with the cache disabled. The server is the production build on the same machine. Raw output: [`performance.json`](performance.json).

| Page                                               | TTFB   | FCP    | LCP    | CLS | JS transferred | Total transferred |
| -------------------------------------------------- | ------ | ------ | ------ | --- | -------------- | ----------------- |
| Home `/en-de`                                      | 151 ms | 468 ms | 468 ms | 0   | 147 KB         | 185 KB            |
| Collection `/en-de/collections/all`                | 151 ms | 452 ms | 740 ms | 0   | 147 KB         | 207 KB            |
| Product `/de-de/products/washed-linen-duvet-cover` | 151 ms | 460 ms | 760 ms | 0   | 154 KB         | 195 KB            |

What these numbers are **not**:

- **Not field data.** Real users bring real networks, devices and extensions. Core Web Vitals are judged on the 75th percentile of field data (CrUX), which a portfolio project without traffic does not have.
- **Not representative of photography.** The demo images are flat illustrations of about 8 KB each. Real product photos are heavier, so LCP on image-led pages will rise. `next/image` with AVIF/WebP and `sizes` is in place for that case.
- **Not INP.** Interaction to Next Paint needs real interactions. The lab proxy used here is blocking time from the Long Tasks API, which was 0 ms in every run; treat that as "no long tasks observed", not as an INP value.
- **Not a CDN.** TTFB is the emulated 150 ms round trip plus a local server answering from the prerender cache.

CI runs the same script with three runs per page and fails if any page goes over **LCP 2.5 s, CLS 0.1 or 200 KB of JavaScript**.

## Decisions that drive the numbers

| Concern | Decision                                                                                                                                                                                                                                                                                                                                               |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| TTFB    | Catalogue pages are prerendered per market and served from the cache. The Storefront API is not on the request path ([ADR 1](decisions/0001-cache-components-and-partial-prerendering.md)).                                                                                                                                                            |
| LCP     | The hero and the first product image use `preload` and `fetchPriority="high"`. Product cards above the fold use `loading="eager"` without preload, because several cards compete to be the LCP element.                                                                                                                                                |
| CLS     | Every image has a fixed aspect-ratio box. No web fonts are loaded (system serif and sans stacks), so there is no font swap. The cart count is in a fixed slot whose fallback has the same size.                                                                                                                                                        |
| INP     | Only three small client components: the variant picker, the market menu (a native `<details>`), and the add-to-cart form. Quantity changes and removal are plain `<form>` server actions with no client component. (They are not a no-JavaScript fallback: the cart streams inside `<Suspense>`, and React needs a script to reveal streamed content.) |
| JS      | No UI library, no state manager, no analytics. The 147 KB is the Next.js and React runtime.                                                                                                                                                                                                                                                            |
| Images  | `next/image` serves AVIF or WebP at the requested width. Shopify CDN images are allowed by host.                                                                                                                                                                                                                                                       |
