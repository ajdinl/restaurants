'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { useState, type ReactNode } from 'react';

export function ThemeProvider({ nonce, children }: { nonce?: string; children: ReactNode }) {
    // The browser keeps the CSP of the first page load, while later server renders bring new nonces.
    const [pageNonce] = useState(nonce);

    return (
        <NextThemesProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
            nonce={pageNonce}
        >
            {children}
        </NextThemesProvider>
    );
}
