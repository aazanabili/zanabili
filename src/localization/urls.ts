import { routing } from './routing';

/**
 * Canonical site origin. Shared by metadata, the sitemap and robots.txt so the
 * URLs the site emits always describe the same host.
 */
export const SITE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://my.zanabili.dev';

const DEFAULT_LOCALE: string = routing.defaultLocale;

/**
 * Build the path a route is actually served at.
 *
 * next-intl is configured with `localePrefix: 'as-needed'` (see ./routing.ts),
 * so the default locale is served WITHOUT a prefix (`/privacy`) while every
 * other locale keeps its prefix (`/ar/privacy`, `/de/privacy`). Canonical and
 * hreflang URLs must follow the same rule or they describe a redirect.
 */
export function localizedPath(locale: string, path = ''): string {
    const suffix =
        path === '' || path === '/'
            ? ''
            : path.startsWith('/')
              ? path
              : `/${path}`;

    if (locale === DEFAULT_LOCALE) return suffix || '/';
    return suffix ? `/${locale}${suffix}` : `/${locale}`;
}

/** Absolute URL for a route in a given locale (canonical / openGraph / JSON-LD). */
export function localizedUrl(locale: string, path = ''): string {
    return `${SITE_URL}${localizedPath(locale, path)}`;
}

/**
 * hreflang alternates for a route: one absolute URL per locale, the default
 * locale unprefixed. Every locale must be listed so the cluster is complete.
 */
export function languageAlternates(path = ''): Record<string, string> {
    return Object.fromEntries(
        routing.locales.map((locale) => [locale, localizedUrl(locale, path)])
    );
}
