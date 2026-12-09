const withPWA =
  process.env.ENABLE_PWA === 'true'
    ? require('next-pwa')({
        dest: 'public',
      })
    : (config) => config;

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep an explicit verification build separate from a running dev server.
  ...(process.env.NEXT_BUILD_DIST_DIR ? { distDir: process.env.NEXT_BUILD_DIST_DIR } : {}),
  // Docker publishes the dev server on loopback, and browsers may resolve
  // localhost to 127.0.0.1 when opening the page. Allow that HMR origin.
  allowedDevOrigins: ['localhost', '127.0.0.1'],
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          ...(process.env.NODE_ENV === 'production'
            ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }]
            : []),
        ],
      },
    ];
  },
  // ── Environment Variable Validation ─────────────────────
  // Next.js will throw at build time if any of these are missing.
  env: (() => {
    // NEXTAUTH_SECRET is runtime-only and must never be copied into the image
    // during `next build`; production Compose supplies it to the server.
    const required = ['NEXT_PUBLIC_API_URL', 'NEXTAUTH_URL'];
    const missing = required.filter((key) => !process.env[key]);
    if (missing.length > 0) {
      console.error('');
      console.error('┌─────────────────────────────────────────────┐');
      console.error('│  FATAL: Missing required environment vars   │');
      console.error('└─────────────────────────────────────────────┘');
      missing.forEach((key) => console.error(`  ✖ ${key}`));
      console.error('');
      console.error('Copy .env.example to .env.local and fill in the required values.');
      console.error('');
      if (process.env.NODE_ENV === 'production') {
        throw new Error(`Missing required env vars: ${missing.join(', ')}`);
      }
    }

    // Warn about optional vars
    const optional = [
      { key: 'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY', desc: 'Stripe payments will be disabled' },
    ];
    const missingOptional = optional.filter((v) => !process.env[v.key]);
    if (missingOptional.length > 0) {
      missingOptional.forEach((v) =>
        console.warn(`  ⚠ ${v.key} not set — ${v.desc}`)
      );
    }

    return {};
  })(),

  turbopack: {
    resolveAlias: {
      '@/*': ['./src/*'],
    }
  },

  experimental: {
    cpus: 1,
    workerThreads: false,
  },

  eslint: {
    ignoreDuringBuilds: true,
  },

  typescript: {
    ignoreBuildErrors: true,
  },

  images: {
    remotePatterns: [
      { 
        protocol: 'http', 
        hostname: 'localhost', 
        port: '4000', 
        pathname: '/uploads/**' 
      },
      { 
        protocol: 'http', 
        hostname: '127.0.0.1', 
        port: '4000', 
        pathname: '/uploads/**' 
      }
    ]
  }
};

module.exports = withPWA({
   reactStrictMode: true,
   ...nextConfig
  });
