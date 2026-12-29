// Used by proxy.ts, so no server-only imports here.

function originOf(url: string | undefined): string | null {
    return url && URL.canParse(url) ? new URL(url).origin : null;
}

// Strict policy: only scripts carrying this request's nonce (and what they load) may run.
export function contentSecurityPolicy(nonce: string): string {
    const isDev = process.env.NODE_ENV === 'development';
    // Uploaded photos come from the API's public host, or from wherever it redirects to (object storage).
    const media = process.env.MEDIA_ORIGINS || originOf(process.env.API_URL ?? 'http://localhost:3001');
    const sentry = originOf(process.env.NEXT_PUBLIC_SENTRY_DSN);

    const directives: Record<string, (string | null | false)[]> = {
        'default-src': ["'self'"],
        // React needs eval for its development-only debugging tools.
        'script-src': ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'", isDev && "'unsafe-eval'"],
        // The dev overlay injects <style> tags without a nonce (and a nonce would switch 'unsafe-inline' off).
        'style-src': ["'self'", isDev ? "'unsafe-inline'" : `'nonce-${nonce}'`],
        // style="..." attributes (React's style prop, next/image).
        'style-src-attr': ["'unsafe-inline'"],
        'img-src': ["'self'", 'blob:', 'data:', media],
        'font-src': ["'self'"],
        'connect-src': ["'self'", sentry],
        'object-src': ["'none'"],
        'base-uri': ["'self'"],
        'form-action': ["'self'"],
        'frame-ancestors': ["'none'"],
    };

    return Object.entries(directives)
        .map(([name, sources]) => [name, ...sources.filter(Boolean)].join(' '))
        .join('; ');
}
