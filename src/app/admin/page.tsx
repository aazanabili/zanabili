import { getSkills } from "@/backend/actions/features/skills";
import { getProjects } from "@/backend/actions/features/projects";
import { getServices } from "@/backend/actions/features/services";
import { getSiteConfig } from "@/backend/actions/features/site-config";
import { getMessages } from "@/backend/actions/messages";
import { getPosts } from "@/backend/actions/blog";
import { AdminDashboardClient } from "@/frontend/components/admin/AdminDashboardClient";

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
    const skills = await getSkills();
    const projects = await getProjects();
    const messages = await getMessages();
    const posts = await getPosts();
    const services = await getServices();
    const aboutConfig = await getSiteConfig('about');

    return (
        <AdminDashboardClient
            initialMessages={messages}
            initialSkills={skills}
            initialProjects={projects}
            initialPosts={posts}
            initialServices={services}
            initialAboutConfig={aboutConfig}
        />
    );
}
