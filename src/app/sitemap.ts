import { MetadataRoute } from 'next';
import { getProjects } from '@/backend/actions/projects';
import { getPosts } from '@/backend/actions/blog';
import { languageAlternates, localizedUrl } from '@/localization/urls';

export const revalidate = 3600; // Revalidate sitemap every hour

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const locales = ['en', 'ar', 'de'] as const;

    const staticRoutes = [
        '',
        '/about',
        '/projects',
        '/blog',
        '/services',
        '/privacy',
    ];

    // Build alternates map: each locale URL points to others
    // (English is served unprefixed — see src/localization/urls.ts)
    function buildAlternates(path: string) {
        return { languages: languageAlternates(path) };
    }

    try {
        const projects = await getProjects();
        const posts = await getPosts({ limit: 1000, publishedOnly: true });

        const sitemapEntries: MetadataRoute.Sitemap = [];

        // 1. Static routes
        staticRoutes.forEach((route) => {
            locales.forEach((locale) => {
                sitemapEntries.push({
                    url: localizedUrl(locale, route),
                    alternates: buildAlternates(route),
                });
            });
        });

        // 2. Projects
         
        projects.forEach((project: any) => {
            if (!project.slug) return;
            const encodedSlug = encodeURIComponent(project.slug);
            const projectPath = `/projects/${encodedSlug}`;
            locales.forEach((locale) => {
                sitemapEntries.push({
                    url: localizedUrl(locale, projectPath),
                    lastModified: new Date(project.updatedAt || project.createdAt || new Date()),
                    alternates: buildAlternates(projectPath),
                });
            });
        });

        // 3. Blog Posts
         
        posts.forEach((post: any) => {
            if (!post.slug) return;
            const encodedSlug = encodeURIComponent(post.slug);
            const postPath = `/blog/${encodedSlug}`;
            locales.forEach((locale) => {
                sitemapEntries.push({
                    url: localizedUrl(locale, postPath),
                    lastModified: new Date(post.updatedAt || post.createdAt || new Date()),
                    alternates: buildAlternates(postPath),
                });
            });
        });

        return sitemapEntries;
    } catch (error: any) {
        if (error.name === 'MongooseServerSelectionError' || error.message?.includes('ECONNREFUSED')) {
            console.warn('[Build Info] MongoDB not available during build phase. Generating static sitemap routes only.');
        } else {
            console.error('Sitemap generation error:', error);
        }
        // Fallback: static routes only, no DB dependency
        return staticRoutes.flatMap((route) =>
            locales.map((locale) => ({
                url: localizedUrl(locale, route),
                alternates: buildAlternates(route),
            }))
        );
    }
}
