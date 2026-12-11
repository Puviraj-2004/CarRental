import React from 'react';
import type { Viewport } from 'next';
import { Providers } from './providers';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata = {
  title: 'CarRental — Fleet & Mobility',
  description: 'Minimalist car rental in France with transparent pricing and digital verification.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning translate="no">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        style={{
          margin: 0,
          padding: 0,
          ['--font-sans' as string]: "'Inter', system-ui, -apple-system, sans-serif",
          ['--font-display' as string]: "'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif",
          fontFamily: "var(--font-sans)",
        }}
      >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
