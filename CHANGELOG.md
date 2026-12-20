# Changelog

All notable changes are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Security

- Content Security Policy for all pages, compatible with Partial Prerendering, with E2E tests that fail on any violation.

## [0.1.0] - 2026-12-20

### Added

- Storefront for four markets (de-de, en-de, en-gb, en-us) with per-currency prices, German and English text, market redirect and market switcher.
- Demo catalogue for the fictional brand Velorn, and a Shopify Storefront API 2026-07 provider behind the same interface.
- Cache Components with tag-based invalidation through a signed Shopify webhook.
- Cart with server actions, stateless demo cart and Shopify cart support. A Shopify cart moves to the visitor's country when they switch market, and a transient API error never replaces a cart.
- SEO: canonical, hreflang, sitemap with alternates, robots, `ProductGroup` and breadcrumb JSON-LD.
- Global 404 and error pages for paths and failures outside a market.
- Unit tests, Playwright E2E with axe (WCAG 2.2 AA), lab performance measurement with budgets, Docker image and CI.
