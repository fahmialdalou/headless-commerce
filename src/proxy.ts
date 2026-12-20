import { NextResponse, type NextRequest } from 'next/server';
import { findMarket, negotiateMarket } from './lib/markets';

export const MARKET_COOKIE = 'market';

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const [, first = ''] = pathname.split('/');
  const market = findMarket(first);

  if (market) {
    const response = NextResponse.next();
    if (request.cookies.get(MARKET_COOKIE)?.value !== market.slug) {
      response.cookies.set(MARKET_COOKIE, market.slug, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
    }
    return response;
  }

  const preferred =
    findMarket(request.cookies.get(MARKET_COOKIE)?.value ?? '') ??
    negotiateMarket(
      request.headers.get('accept-language'),
      request.headers.get('x-vercel-ip-country') ?? request.headers.get('cf-ipcountry'),
    );
  const url = request.nextUrl.clone();
  url.pathname = `/${preferred.slug}${pathname === '/' ? '' : pathname}`;
  url.search = search;
  const response = NextResponse.redirect(url, 307);
  response.headers.set('Vary', 'Accept-Language, Cookie');
  return response;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|images|icon.svg|favicon.ico|sitemap.xml|robots.txt).*)'],
};
