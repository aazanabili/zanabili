import { getSkills } from "@/backend/actions/skills";
import { getProjects } from "@/backend/actions/projects";
import { getServices } from "@/backend/actions/services";
import { getSiteConfig } from "@/backend/actions/site-config";
import { getMessages } from "@/backend/actions/messages";
import { getPosts } from "@/backend/actions/blog";
import { getServiceCatalog, getCatalogMeta } from "@/backend/actions/service-catalog";
import { getTestimonials } from "@/backend/actions/testimonials";
import { AdminDashboardClient } from "@/frontend/components/admin/AdminDashboardClient";

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
    const skills = await getSkills();
    const projects = await getProjects();
    const messages = await getMessages();
    const posts = await getPosts();
    const services = await getServices();
    const aboutConfig = await getSiteConfig('about');
    const catalog = await getServiceCatalog();
    const catalogMeta = await getCatalogMeta();
    const testimonials = await getTestimonials().catch(() => []);

    return (
        <AdminDashboardClient
            initialMessages={messages}
            initialSkills={skills}
            initialProjects={projects}
            initialPosts={posts}
            initialServices={services}
            initialAboutConfig={aboutConfig}
            initialCatalog={catalog}
            initialCatalogMeta={catalogMeta}
            initialTestimonials={testimonials}
        />
    );
}
