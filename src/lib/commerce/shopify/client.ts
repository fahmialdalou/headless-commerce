export const STOREFRONT_API_VERSION = '2026-07';

export type StorefrontConfig = { endpoint: string; token: string | undefined };

export class StorefrontError extends Error {
  constructor(
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'StorefrontError';
  }
}

export function storefrontConfig(env: Record<string, string | undefined> = process.env): StorefrontConfig | null {
  const domain = env['SHOPIFY_STORE_DOMAIN']?.trim();
  if (!domain) return null;
  const host = domain.replace(/^https?:\/\//, '').replace(/\/+$/, '');
  return {
    endpoint: `https://${host}/api/${STOREFRONT_API_VERSION}/graphql.json`,
    token: env['SHOPIFY_STOREFRONT_ACCESS_TOKEN']?.trim() || undefined,
  };
}

type GraphQLResponse<T> = { data?: T; errors?: Array<{ message: string }> };

export async function storefrontFetch<T>(
  config: StorefrontConfig,
  query: string,
  variables: Record<string, unknown>,
  fetchImpl: typeof fetch = fetch,
): Promise<T> {
  const headers: Record<string, string> = { 'content-type': 'application/json', accept: 'application/json' };
  if (config.token) headers['X-Shopify-Storefront-Access-Token'] = config.token;

  let response: Response;
  try {
    response = await fetchImpl(config.endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(8_000),
    });
  } catch (error) {
    throw new StorefrontError('Storefront API unreachable', error);
  }
  if (!response.ok) throw new StorefrontError(`Storefront API responded ${String(response.status)}`);
  const body = (await response.json()) as GraphQLResponse<T>;
  if (body.errors?.length) throw new StorefrontError(body.errors.map((error) => error.message).join('; '), body.errors);
  if (!body.data) throw new StorefrontError('Storefront API returned no data');
  return body.data;
}
