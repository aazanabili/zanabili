import { getSkills, getProjects } from "@/actions/admin";
import { getMessages } from "@/actions/messages";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
    const skills = await getSkills();
    const projects = await getProjects();
    const messages = await getMessages();

    return (
        <AdminDashboardClient
            initialMessages={messages}
            initialSkills={skills}
            initialProjects={projects}
        />
    );
}
