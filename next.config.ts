import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/localization/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
    allowedDevOrigins: ["my.zanabili.work", "zanabili.dev", "*.zanabili.dev", "72.61.80.152"],
    experimental: {
        serverActions: {
            bodySizeLimit: '10mb' as any,
        },
    },
};

export default withNextIntl(nextConfig);
