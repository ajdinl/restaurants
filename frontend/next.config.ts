import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

// The Content-Security-Policy needs a nonce per request, so src/proxy.ts sets it.
const securityHeaders = [
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
    // Browsers ignore it over plain http, so `npm start` on localhost is unaffected.
    { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
];

const nextConfig: NextConfig = {
    // Every screen is per-user data from the Rails API, so there is nothing to prerender or cache;
    // the classic dynamic model keeps pages simple (cookies() just makes a route dynamic).
    cacheComponents: false,
    poweredByHeader: false,
    experimental: {
        // Profile photos are up to 2 MB; the default 1 MB limit would cut them off before the API sees them.
        serverActions: { bodySizeLimit: '3mb' },
    },
    turbopack: {
        // Pin the workspace root; a stray lockfile higher up would otherwise be picked up.
        root: process.cwd(),
        rules: {
            '*.css': {
                loaders: ['@tailwindcss/turbopack'],
                as: '*.css',
            },
        },
    },
    async headers() {
        return [{ source: '/:path*', headers: securityHeaders }];
    },
};

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

export default withNextIntl(nextConfig);
