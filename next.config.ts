import createNextIntlPlugin from 'next-intl/plugin';

import path from "path";

const withNextIntl = createNextIntlPlugin('./src/localization/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
    outputFileTracingRoot: path.join(__dirname, '../../'),
    allowedDevOrigins: ["my.zanabili.work", "zanabili.dev", "*.zanabili.dev", "72.61.80.152"],
    experimental: {
        serverActions: {
            bodySizeLimit: '10mb' as any,
        },
    },
};

export default withNextIntl(nextConfig);
