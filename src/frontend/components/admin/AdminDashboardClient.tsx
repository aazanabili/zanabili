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
import { logoutAdmin } from "@/backend/actions/auth";
import { toggleReadStatus, deleteMessage } from "@/backend/actions/messages";
import { ThemeToggle } from "@/frontend/components/ThemeToggle";
import { ChangePasswordForm } from "@/frontend/components/admin/security/ChangePasswordForm";
import { BackupManager } from "@/frontend/components/admin/settings/BackupManager";
import { ContactInfoForm } from "@/frontend/components/admin/settings/ContactInfoForm";
import { TestimonialsManager } from "@/frontend/components/admin/testimonials/TestimonialsManager";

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
        // eslint-disable-next-line react-hooks/set-state-in-effect -- resync local editable state when the server sends fresh props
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
        // eslint-disable-next-line react-hooks/set-state-in-effect -- flip the hydration guard once mounted so client-only widgets render
        setMounted(true);
    }, []);

    if (!mounted) {
        return null; // or a loading skeleton
    }

    return (
        <div className="mx-auto w-full max-w-7xl px-6 py-10">
            <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-accent text-[0.8125rem] font-semibold uppercase tracking-[0.08em]">
                        Zanabili<span className="font-medium">.dev</span>
                    </p>
                    <h1 className="mt-2 text-[clamp(1.75rem,3vw,2.5rem)] font-bold tracking-[-0.02em] text-ink">
                        Admin Dashboard
                    </h1>
                </div>
                <div className="flex items-center gap-2">
                    <ThemeToggle />
                    <Link href="/"><Button variant="outline">Go Home</Button></Link>
                    <form action={logoutAdmin}><Button variant="destructive">Logout</Button></form>
                </div>
            </div>

            <Tabs defaultValue="messages" className="space-y-8">
                <TabsList className="flex h-auto flex-wrap gap-2">
                    <TabsTrigger
                        value="messages"
                        className={`flex items-center gap-2 ${unreadCount > 0 ? "text-red-600 data-[state=active]:bg-red-600 data-[state=active]:text-white dark:text-red-400" : ""}`}
                    >
                        Messages
                        {unreadCount > 0 && (
                            <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white shadow-soft">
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
