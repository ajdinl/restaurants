import { NextResponse, type NextRequest } from 'next/server';
import { PUBLIC_PATHS, SESSION_COOKIE } from '@/lib/constants';
import { contentSecurityPolicy } from '@/lib/csp';

// Sets the CSP and does an optimistic session check: it looks for the cookie, the API decides whether the token is valid.
export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const hasSession = request.cookies.has(SESSION_COOKIE);
    const isPublic = PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));

    if (!hasSession && !isPublic) {
        return NextResponse.redirect(new URL('/login', request.url));
    }
    if (hasSession && pathname === '/login') {
        return NextResponse.redirect(new URL('/', request.url));
    }

    // Next.js reads the nonce from the request's CSP header and puts it on its own scripts.
    const nonce = btoa(crypto.randomUUID());
    const policy = contentSecurityPolicy(nonce);
    const headers = new Headers(request.headers);
    headers.set('x-nonce', nonce);
    headers.set('Content-Security-Policy', policy);

    const response = NextResponse.next({ request: { headers } });
    response.headers.set('Content-Security-Policy', policy);
    return response;
}

export const config = {
    matcher: ['/((?!_next/static|_next/image|session/expired|icon.svg|favicon.ico|robots.txt).*)'],
};
