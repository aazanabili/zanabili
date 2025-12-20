import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/localization/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
    experimental: {
        serverActions: {
            bodySizeLimit: '10mb' as any,
        },
        allowedDevOrigins: ['72.61.80.152', 'localhost:3000', 'zanabili.dev'],
    },
};

export default withNextIntl(nextConfig);
