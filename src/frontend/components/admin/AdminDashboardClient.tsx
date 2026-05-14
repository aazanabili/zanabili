"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/frontend/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/frontend/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/frontend/components/ui/tabs";
import { MessagesList } from "@/frontend/components/admin/messages/MessagesList";
import { SkillsManager } from "@/frontend/components/admin/skills/SkillsManager";
import { ProjectsManager } from "@/frontend/components/admin/projects/ProjectsManager";
import { SiteConfigForm } from "@/frontend/components/admin/shared/SiteConfigForm";
import { GlobalConfigForm } from "@/frontend/components/admin/settings/GlobalConfigForm";
import { SocialLinksForm } from "@/frontend/components/admin/shared/SocialLinksForm";
import { BlogManager } from "@/frontend/components/admin/blog/BlogManager";
import { ServicesManager } from "@/frontend/components/admin/services/ServicesManager";
import { ServiceCatalogManager } from "@/frontend/components/admin/services/ServiceCatalogManager";
import { CatalogMetaForm } from "@/frontend/components/admin/services/CatalogMetaForm";
import { AboutManager } from "@/frontend/components/admin/about/AboutManager";
import { getPosts } from "@/backend/actions/blog";
import { logoutAdmin } from "@/backend/actions/auth";
import { toggleReadStatus, deleteMessage } from "@/backend/actions/messages";
import { ThemeToggle } from "@/frontend/components/ThemeToggle";
import { ChangePasswordForm } from "@/frontend/components/admin/security/ChangePasswordForm";
import { BackupManager } from "@/frontend/components/admin/settings/BackupManager";
import { ContactInfoForm } from "@/frontend/components/admin/settings/ContactInfoForm";
import { TestimonialsManager } from "@/frontend/components/admin/testimonials/TestimonialsManager";
import { DeleteConfirmDialog } from "@/frontend/components/admin/shared/DeleteConfirmDialog";

interface AdminDashboardClientProps {
    initialMessages: any[];
    initialSkills: any[];
    initialProjects: any[];
    initialPosts: any[];
    initialServices: any[];
    initialAboutConfig: any;
    initialCatalog: any;
    initialCatalogMeta: any;
    initialTestimonials: any[];
}

export function AdminDashboardClient({
    initialMessages,
    initialSkills,
    initialProjects,
    initialPosts,
    initialServices,
    initialAboutConfig,
    initialCatalog,
    initialCatalogMeta,
    initialTestimonials,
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
                    <TabsTrigger value="catalog">Catalog</TabsTrigger>
                    <TabsTrigger value="blog">Blog</TabsTrigger>
                    <TabsTrigger value="testimonials">Testimonials</TabsTrigger>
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
                    <SkillsManager initialSkills={skills} />
                </TabsContent>

                <TabsContent value="projects" className="space-y-4">
                    <ProjectsManager initialProjects={projects} />
                </TabsContent>

                <TabsContent value="services" className="space-y-4">
                    <ServicesManager initialServices={services} />
                </TabsContent>

                <TabsContent value="catalog" className="space-y-4">
                    <ServiceCatalogManager initialCategories={initialCatalog?.categories || []} />
                </TabsContent>

                <TabsContent value="blog" className="space-y-4">
                    <BlogManager posts={posts} />
                </TabsContent>

                <TabsContent value="testimonials" className="space-y-4">
                    <TestimonialsManager initialTestimonials={initialTestimonials} />
                </TabsContent>

                <TabsContent value="about">
                    <AboutManager initialConfig={initialAboutConfig} />
                </TabsContent>

                <TabsContent value="settings">
                    <div className="grid gap-6 max-w-4xl grid-cols-1 md:grid-cols-2">
                        <GlobalConfigForm />
                        <SiteConfigForm />
                        <SocialLinksForm />
                        <ContactInfoForm />
                        <ChangePasswordForm />
                        <CatalogMetaForm initialMeta={initialCatalogMeta || {}} />
                        <div className="md:col-span-2">
                            <BackupManager />
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
