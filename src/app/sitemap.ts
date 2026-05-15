import { MetadataRoute } from 'next';
import { getProjects } from '@/backend/actions/projects';
import { getPosts } from '@/backend/actions/blog';

export const revalidate = 3600; // Revalidate sitemap every hour

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://my.zanabili.dev';
    const locales = ['en', 'ar', 'de'] as const;

    const staticRoutes = [
        '',
        '/about',
        '/projects',
        '/blog',
        '/services',
    ];

    // Build alternates map: each locale URL points to others
    function buildAlternates(path: string) {
        return {
            languages: Object.fromEntries(
                locales.map((loc) => [loc, `${baseUrl}/${loc}${path}`])
            ) as Record<string, string>,
        };
    }

    try {
        const projects = await getProjects();
        const posts = await getPosts({ limit: 1000, publishedOnly: true });

        const sitemapEntries: MetadataRoute.Sitemap = [];

        // 1. Static routes
        staticRoutes.forEach((route) => {
            locales.forEach((locale) => {
                sitemapEntries.push({
                    url: `${baseUrl}/${locale}${route}`,
                    lastModified: new Date(),
                    changeFrequency: route === '' ? 'daily' : 'weekly',
                    priority: route === '' ? 1.0 : 0.75,
                    alternates: buildAlternates(route),
                });
            });
        });

        // 2. Projects
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        projects.forEach((project: any) => {
            if (!project.slug) return;
            const encodedSlug = encodeURIComponent(project.slug);
            const projectPath = `/projects/${encodedSlug}`;
            locales.forEach((locale) => {
                sitemapEntries.push({
                    url: `${baseUrl}/${locale}${projectPath}`,
                    lastModified: new Date(project.updatedAt || project.createdAt || new Date()),
                    changeFrequency: 'monthly',
                    priority: 0.9, // Projects are high-value conversion pages
                    alternates: buildAlternates(projectPath),
                });
            });
        });

        // 3. Blog Posts
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        posts.forEach((post: any) => {
            if (!post.slug) return;
            const encodedSlug = encodeURIComponent(post.slug);
            const postPath = `/blog/${encodedSlug}`;
            locales.forEach((locale) => {
                sitemapEntries.push({
                    url: `${baseUrl}/${locale}${postPath}`,
                    lastModified: new Date(post.updatedAt || post.createdAt || new Date()),
                    changeFrequency: 'weekly',
                    priority: 0.9,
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
                url: `${baseUrl}/${locale}${route}`,
                lastModified: new Date(),
                changeFrequency: 'weekly' as const,
                priority: route === '' ? 1.0 : 0.8,
                alternates: buildAlternates(route),
            }))
        );
    }
}
