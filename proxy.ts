import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { auth0 } from './lib/auth0';
import { isAdminKey } from './lib/authorization';

const isUnder = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

const redirectToLogin = ({ nextUrl, url }: NextRequest) => {
  const loginUrl = new URL('/auth/login', url);
  loginUrl.searchParams.set('returnTo', nextUrl.pathname + nextUrl.search);
  return NextResponse.redirect(loginUrl);
};

const presentationRoute = /^\/\d{4}\/[^/]+(\/.*)?$/;

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const adminOnly = isUnder(pathname, '/admin');
  const loggedInOnly =
    adminOnly || isUnder(pathname, '/me') || presentationRoute.test(pathname);

  if (loggedInOnly) {
    const session = await auth0.getSession(request);
    if (!session) {
      return redirectToLogin(request);
    }
    if (adminOnly && !session.user[isAdminKey]) {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  // Skip Auth0 middleware for application routes under /me
  // to prevent Auth0 from proxying to its My Account API
  if (pathname.startsWith('/me/')) {
    return NextResponse.next();
  }

  return await auth0.middleware(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)'
  ]
};
