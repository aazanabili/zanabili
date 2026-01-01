import { MetadataRoute } from 'next';
import { getProjects } from '@/backend/actions/projects';
import { getPosts } from '@/backend/actions/blog';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://my.zanabili.work';
    const locales = ['en', 'ar', 'de'];

    // Static routes
    const staticRoutes = [
        '',
        '/about',
        '/projects',
        '/blog',
        '/services',
        '/skills',
        '/contact',
    ];

    // Fetch dynamic content
    const projects = await getProjects();
    const posts = await getPosts({ limit: 1000, publishedOnly: true });

    const sitemapEntries: MetadataRoute.Sitemap = [];

    // 1. Generate URLs for static routes in all locales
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

    // 2. Generate URLs for Projects
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    projects.forEach((project: any) => {
        locales.forEach((locale) => {
            sitemapEntries.push({
                url: `${baseUrl}/${locale}/projects/${project.slug}`,
                lastModified: new Date(project.updatedAt || project.createdAt),
                changeFrequency: 'monthly',
                priority: 0.7,
            });
        });
    });

    // 3. Generate URLs for Blog Posts
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    posts.forEach((post: any) => {
        locales.forEach((locale) => {
            sitemapEntries.push({
                url: `${baseUrl}/${locale}/blog/${post.slug}`,
                lastModified: new Date(post.updatedAt || post.createdAt),
                changeFrequency: 'weekly',
                priority: 0.9,
            });
        });
    });

    return sitemapEntries;
}
