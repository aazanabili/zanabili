"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/frontend/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/frontend/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/frontend/components/ui/tabs";
import { MessagesList } from "@/frontend/components/admin/messages/MessagesList";
import { AddSkillDialog } from "@/frontend/components/admin/skills/AddSkillDialog";
import { AddProjectDialog } from "@/frontend/components/admin/projects/AddProjectDialog";
import { EditSkillDialog } from "@/frontend/components/admin/skills/EditSkillDialog";
import { EditProjectDialog } from "@/frontend/components/admin/projects/EditProjectDialog";
import { SiteConfigForm } from "@/frontend/components/admin/shared/SiteConfigForm";
import { GlobalConfigForm } from "@/frontend/components/admin/settings/GlobalConfigForm";
import { SocialLinksForm } from "@/frontend/components/admin/shared/SocialLinksForm";
import { BlogManager } from "@/frontend/components/admin/blog/BlogManager";
import { ServicesManager } from "@/frontend/components/admin/services/ServicesManager";
import { AboutManager } from "@/frontend/components/admin/about/AboutManager";
import { getPosts } from "@/backend/actions/blog";
import { logoutAdmin } from "@/backend/actions/auth";
import { deleteSkill } from "@/backend/actions/skills";
import { deleteProject } from "@/backend/actions/projects";
import { toggleReadStatus, deleteMessage } from "@/backend/actions/messages";
import { ThemeToggle } from "@/frontend/components/ThemeToggle";
import { ChangePasswordForm } from "@/frontend/components/admin/security/ChangePasswordForm";
import { BackupManager } from "@/frontend/components/admin/settings/BackupManager";
import { DeleteConfirmDialog } from "@/frontend/components/admin/shared/DeleteConfirmDialog";

interface AdminDashboardClientProps {
    initialMessages: any[];
    initialSkills: any[];
    initialProjects: any[];
    initialPosts: any[];
    initialServices: any[];
    initialAboutConfig: any;
}

export function AdminDashboardClient({
    initialMessages,
    initialSkills,
    initialProjects,
    initialPosts,
    initialServices,
    initialAboutConfig
}: AdminDashboardClientProps) {
    const router = useRouter();
    const [messages, setMessages] = useState(initialMessages);
    const [skills, setSkills] = useState(initialSkills);
    const [projects, setProjects] = useState(initialProjects);
    const [posts, setPosts] = useState(initialPosts);
    const [services, setServices] = useState(initialServices);

    // Sync state with server props when they change (e.g. after router.refresh)
    useEffect(() => {
        setMessages(initialMessages);
        setSkills(initialSkills);
        setProjects(initialProjects);
        setPosts(initialPosts);
        setServices(initialServices);
    }, [initialMessages, initialSkills, initialProjects, initialPosts, initialServices]);

    const unreadCount = messages ? messages.filter((m) => !m.isRead).length : 0;

    const handleToggleRead = async (id: string, currentStatus: boolean) => {
        // Optimistic Update
        setMessages((prev) =>
            prev.map((msg) =>
                msg._id === id ? { ...msg, isRead: !currentStatus } : msg
            )
        );

        try {
            const result = await toggleReadStatus(id, currentStatus);
            if (!result.success) {
                throw new Error("Server failed");
            }
            router.refresh();
        } catch (error) {
            console.error("Failed to toggle read status", error);
            // Revert on failure (optional, but good practice)
            setMessages((prev) =>
                prev.map((msg) =>
                    msg._id === id ? { ...msg, isRead: currentStatus } : msg
                )
            );
        }
    };

    const handleDeleteMessage = async (id: string) => {
        // Optimistic Update
        const previousMessages = [...messages];
        setMessages((prev) => prev.filter((msg) => msg._id !== id));

        try {
            const result = await deleteMessage(id);
            if (!result.success) {
                throw new Error("Server failed");
            }
            router.refresh();
        } catch (error) {
            console.error("Failed to delete message", error);
            setMessages(previousMessages); // Revert
            alert("Failed to delete message");
        }
    };

    const handleDeleteSkill = async (id: string) => {
        const previousSkills = [...skills];
        setSkills((prev) => prev.filter((s) => s._id !== id));

        try {
            const result = await deleteSkill(id);
            if (!result.success) {
                throw new Error("Server failed");
            }
            router.refresh();
        } catch (error) {
            console.error("Failed to delete skill", error);
            setSkills(previousSkills);
            alert("Failed to delete skill");
        }
    };

    const handleDeleteProject = async (id: string) => {
        const previousProjects = [...projects];
        setProjects((prev) => prev.filter((p) => p._id !== id));

        try {
            const result = await deleteProject(id);
            if (!result.success) {
                throw new Error("Server failed");
            }
            router.refresh();
        } catch (error) {
            console.error("Failed to delete project", error);
            setProjects(previousProjects);
            alert("Failed to delete project");
        }
    };

    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return null; // or a loading skeleton
    }

    return (
        <div className="container mx-auto p-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">Admin Dashboard</h1>
                <div className="flex gap-4">
                    <ThemeToggle />
                    <Link href="/"><Button variant="outline">Go Home</Button></Link>
                    <form action={logoutAdmin}><Button variant="destructive">Logout</Button></form>
                </div>
            </div>

            <Tabs defaultValue="messages" className="space-y-6">
                <TabsList className="flex flex-wrap h-auto gap-2">
                    <TabsTrigger
                        value="messages"
                        className={`flex items-center gap-2 ${unreadCount > 0 ? "text-red-500 data-[state=active]:bg-red-500 data-[state=active]:text-white" : ""}`}
                    >
                        Messages
                        {unreadCount > 0 && (
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full min-w-[18px] h-[18px] flex items-center justify-center font-bold shadow-sm ${unreadCount > 0 ? "bg-white text-red-500" : "bg-red-500 text-white"}`}>
                                {unreadCount}
                            </span>
                        )}
                    </TabsTrigger>
                    <TabsTrigger value="skills">Skills</TabsTrigger>
                    <TabsTrigger value="projects">Projects</TabsTrigger>
                    <TabsTrigger value="services">Services</TabsTrigger>
                    <TabsTrigger value="blog">Blog</TabsTrigger>
                    <TabsTrigger value="about">About Page</TabsTrigger>
                    <TabsTrigger value="settings">Settings</TabsTrigger>
                </TabsList>

                <TabsContent value="messages">
                    <Card>
                        <CardHeader>
                            <CardTitle>Contact Messages</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <MessagesList
                                messages={messages}
                                onToggleRead={handleToggleRead}
                                onDelete={handleDeleteMessage}
                            />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="skills">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>All Skills</CardTitle>
                            <AddSkillDialog />
                        </CardHeader>
                        <CardContent>
                            {skills.length === 0 ? (
                                <p className="text-muted-foreground text-center py-8">No skills added yet.</p>
                            ) : (
                                <div className="grid gap-4">
                                    {skills.map((skill: any) => (
                                        <div key={skill._id} className="flex items-center justify-between p-4 border rounded-lg">
                                            <div className="flex items-center gap-4">
                                                {skill.image ? (
                                                    <img src={skill.image} alt={typeof skill.name === 'string' ? skill.name : skill.name?.en} className="w-10 h-10 rounded-full object-cover" />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                                                        <span className="text-lg font-bold">
                                                            {(typeof skill.name === 'string' ? skill.name : skill.name?.en || "S").substring(0, 1)}
                                                        </span>
                                                    </div>
                                                )}
                                                <div>
                                                    <h4 className="font-semibold">{typeof skill.name === 'string' ? skill.name : skill.name?.en || "Untitled"}</h4>
                                                    <p className="text-sm text-muted-foreground">{skill.category} • {skill.proficiency}%</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <EditSkillDialog skill={skill} />
                                                <DeleteConfirmDialog
                                                    onConfirm={() => handleDeleteSkill(skill._id)}
                                                    description="Are you sure you want to delete this skill?"
                                                    trigger={
                                                        <Button variant="destructive" size="sm">
                                                            Delete
                                                        </Button>
                                                    }
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="projects" className="space-y-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>All Projects</CardTitle>
                            <AddProjectDialog />
                        </CardHeader>
                        <CardContent>
                            {projects.length === 0 ? (
                                <p className="text-muted-foreground text-center py-8">No projects added yet.</p>
                            ) : (
                                <div className="grid gap-4">
                                    {projects.map((project: any) => (
                                        <div key={project._id} className="flex items-center justify-between p-4 border rounded-lg">
                                            <div className="flex items-center gap-4">
                                                {project.image ? (
                                                    <img src={project.image} alt={typeof project.title === 'string' ? project.title : project.title?.en} className="w-16 h-10 rounded object-cover" />
                                                ) : (
                                                    <div className="w-16 h-10 rounded bg-secondary flex items-center justify-center">
                                                        <span className="font-bold">
                                                            {(typeof project.title === 'string' ? project.title : project.title?.en || "P").substring(0, 1)}
                                                        </span>
                                                    </div>
                                                )}
                                                <div>
                                                    <h4 className="font-semibold">{typeof project.title === 'string' ? project.title : project.title?.en || "Untitled"}</h4>
                                                    <p className="text-sm text-muted-foreground max-w-md truncate">
                                                        {typeof project.description === 'string' ? project.description : project.description?.en || "No description"}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <EditProjectDialog project={project} />
                                                <DeleteConfirmDialog
                                                    onConfirm={() => handleDeleteProject(project._id)}
                                                    description="Are you sure you want to delete this project?"
                                                    trigger={
                                                        <Button variant="destructive" size="sm">
                                                            Delete
                                                        </Button>
                                                    }
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="services" className="space-y-4">
                    <ServicesManager services={services} />
                </TabsContent>

                <TabsContent value="blog" className="space-y-4">
                    <BlogManager posts={posts} />
                </TabsContent>

                <TabsContent value="about">
                    <AboutManager initialConfig={initialAboutConfig} />
                </TabsContent>

                <TabsContent value="settings">
                    <div className="grid gap-6 max-w-4xl grid-cols-1 md:grid-cols-2">
                        <GlobalConfigForm />
                        <SiteConfigForm />
                        <SocialLinksForm />
                        <ChangePasswordForm />
                        <div className="md:col-span-2">
                            <BackupManager />
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
