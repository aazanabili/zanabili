import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/localization/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
    compiler: {
        removeConsole: process.env.NODE_ENV === 'production',
    },
    // Standalone output: produces a self-contained build for Docker deployment
    // This copies only the necessary files (including node_modules) to .next/standalone
    output: 'standalone' as const,
    productionBrowserSourceMaps: true,
    allowedDevOrigins: ["my.zanabili.dev", "zanabili.dev", "*.zanabili.dev", "72.61.80.152"],
    poweredByHeader: false, // Security: Hide Next.js version
    experimental: {
        serverActions: {
            bodySizeLimit: '50mb' as any,
        },
    },
    async headers() {
        return [
            {
                source: '/:path*',
                headers: [
                    {
                        key: 'X-DNS-Prefetch-Control',
                        value: 'on'
                    },
                    {
                        key: 'Strict-Transport-Security',
                        value: 'max-age=63072000; includeSubDomains; preload'
                    },
                    {
                        key: 'X-XSS-Protection',
                        value: '1; mode=block'
                    },
                    {
                        key: 'X-Frame-Options',
                        value: 'SAMEORIGIN'
                    },
                    {
                        key: 'X-Content-Type-Options',
                        value: 'nosniff'
                    },
                    {
                        key: 'Referrer-Policy',
                        value: 'origin-when-cross-origin'
                    },
                    {
                        key: 'Permissions-Policy',
                        value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()'
                    },
                    {
                        key: 'Content-Security-Policy',
                        value: "default-src 'none'; script-src 'self' 'unsafe-inline' http://localhost:8400; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data: https:; font-src 'self' data:; connect-src 'self' https: http://localhost:8400; frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self';"
                    }
                ]
            }
        ];
    },
};

export default withNextIntl(nextConfig);
