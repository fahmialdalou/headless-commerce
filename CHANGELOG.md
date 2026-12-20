# Changelog

All notable changes are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [0.1.0] - 2026-12-20

### Added

- Storefront for four markets (de-de, en-de, en-gb, en-us) with per-currency prices, German and English text, market redirect and market switcher.
- Demo catalogue for the fictional brand Velorn, and a Shopify Storefront API 2026-07 provider behind the same interface.
- Cache Components with tag-based invalidation through a signed Shopify webhook.
- Cart with server actions, stateless demo cart and Shopify cart support.
- SEO: canonical, hreflang, sitemap with alternates, robots, `ProductGroup` and breadcrumb JSON-LD.
- Unit tests, Playwright E2E with axe (WCAG 2.2 AA), lab performance measurement with budgets, Docker image and CI.
