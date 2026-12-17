import { NextResponse, type NextRequest } from 'next/server';
import { defaultLocale, locales } from '@/lib/i18n';
import { siteLocked } from '@/lib/siteLock';

const PUBLIC_FILE = /\.(.*)$/;

/** Sends every un-prefixed request to the default locale, /ja. */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/images') ||
    PUBLIC_FILE.test(pathname)
  ) {
    return NextResponse.next();
  }

  // Payment hold: only the Japanese home page can be opened.
  if (siteLocked && pathname !== `/${defaultLocale}`) {
    const home = request.nextUrl.clone();
    home.pathname = `/${defaultLocale}`;
    home.search = '';
    return NextResponse.redirect(home, 307);
  }

  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/${defaultLocale}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!_next|api|images|favicon.ico).*)'],
};
