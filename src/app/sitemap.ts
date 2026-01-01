import { MetadataRoute } from 'next';
import { getProjects } from '@/backend/actions/projects';
import { getPosts } from '@/backend/actions/blog';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://my.zanabili.work';
    const locales = ['en', 'ar', 'de'];

    const staticRoutes = [
        '',
        '/about',
        '/projects',
        '/blog',
        '/services',
        '/skills',
        '/contact',
    ];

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
                    changeFrequency: 'weekly',
                    priority: route === '' ? 1.0 : 0.8,
                });
            });
        });

        // 2. Projects
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        projects.forEach((project: any) => {
            if (!project.slug) return;
            // Encode slug to handle Arabic or special characters
            const encodedSlug = encodeURIComponent(project.slug);
            locales.forEach((locale) => {
                sitemapEntries.push({
                    url: `${baseUrl}/${locale}/projects/${encodedSlug}`,
                    lastModified: new Date(project.updatedAt || project.createdAt || new Date()),
                    changeFrequency: 'monthly',
                    priority: 0.7,
                });
            });
        });

        // 3. Blog Posts
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        posts.forEach((post: any) => {
            if (!post.slug) return;
            const encodedSlug = encodeURIComponent(post.slug);
            locales.forEach((locale) => {
                sitemapEntries.push({
                    url: `${baseUrl}/${locale}/blog/${encodedSlug}`,
                    lastModified: new Date(post.updatedAt || post.createdAt || new Date()),
                    changeFrequency: 'weekly',
                    priority: 0.9,
                });
            });
        });

        return sitemapEntries;
    } catch (error) {
        console.error("Sitemap generation error:", error);
        // Fallback for static routes
        return staticRoutes.flatMap(route =>
            locales.map(locale => ({
                url: `${baseUrl}/${locale}${route}`,
                lastModified: new Date(),
                priority: route === '' ? 1.0 : 0.8
            }))
        );
    }
}
