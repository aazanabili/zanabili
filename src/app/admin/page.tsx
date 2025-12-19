import { getSkills, getProjects, getServices, getSiteConfig } from "@/actions/admin";
import { getMessages } from "@/actions/messages";
import { getPosts } from "@/actions/blog";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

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
