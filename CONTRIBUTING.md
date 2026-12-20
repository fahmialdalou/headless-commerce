# Contributing

```bash
pnpm install
pnpm dev                       # demo catalogue on http://localhost:3000
pnpm lint && pnpm typecheck && pnpm format:check
pnpm test                      # unit tests
pnpm build && pnpm test:e2e    # Playwright, starts the production server on :3100
```

## Ground rules

- **Catalogue reads go through `src/lib/commerce/index.ts`.** That is where cache lifetimes and tags live. A page that calls a provider directly bypasses invalidation.
- **Per-visitor reads (cookies, headers, `searchParams`) go inside `<Suspense>`.** Otherwise the whole route becomes dynamic. `next build` lists every route as `◐` (partial prerender); keep it that way.
- **Both providers implement every `CommerceProvider` method.** A new field needs a demo value and a Shopify mapping with a contract test in `tests/unit/shopify-provider.test.ts`. Validate new GraphQL against the Storefront schema, then run `pnpm check:shopify`.
- **New UI text goes in both dictionaries.** A unit test fails if German misses a key.
- **Accessibility is tested.** Add new pages to `tests/e2e/accessibility.spec.ts`.
- **Performance numbers in docs come from `pnpm measure`,** never from memory.

## Commits

Conventional Commits: `feat:`, `fix:`, `perf:`, `docs:`, `test:`, `refactor:`, `ci:`, `chore:`.
