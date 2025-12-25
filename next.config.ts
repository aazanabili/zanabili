import createNextIntlPlugin from 'next-intl/plugin';

import path from "path";

const withNextIntl = createNextIntlPlugin('./src/localization/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
    outputFileTracingRoot: path.join(__dirname, '../../'),
    allowedDevOrigins: ["my.zanabili.work", "zanabili.dev", "*.zanabili.dev", "72.61.80.152"],
    poweredByHeader: false, // Security: Hide Next.js version
    experimental: {
        serverActions: {
            bodySizeLimit: '10mb' as any,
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
                        key: 'Content-Security-Policy',
                        value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data: https:; font-src 'self' data:; connect-src 'self' https:;"
                    }
                ]
            }
        ];
    },
};

export default withNextIntl(nextConfig);
