"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessagesList } from "@/components/admin/MessagesList";
import { AddSkillDialog } from "@/components/admin/AddSkillDialog";
import { AddProjectDialog } from "@/components/admin/AddProjectDialog";
import { EditSkillDialog } from "@/components/admin/EditSkillDialog";
import { EditProjectDialog } from "@/components/admin/EditProjectDialog";
import { SiteConfigForm } from "@/components/admin/SiteConfigForm";
import { logoutAdmin } from "@/actions/auth";
import { deleteSkill, deleteProject } from "@/actions/admin";
import { toggleReadStatus, deleteMessage } from "@/actions/messages";
import { ThemeToggle } from "@/components/ThemeToggle";

interface AdminDashboardClientProps {
    initialMessages: any[];
    initialSkills: any[];
    initialProjects: any[];
}

export function AdminDashboardClient({ initialMessages, initialSkills, initialProjects }: AdminDashboardClientProps) {
    const router = useRouter();
    const [messages, setMessages] = useState(initialMessages);
    const [skills, setSkills] = useState(initialSkills);
    const [projects, setProjects] = useState(initialProjects);

    // Sync state with server props when they change (e.g. after router.refresh)
    useEffect(() => {
        setMessages(initialMessages);
        setSkills(initialSkills);
        setProjects(initialProjects);
    }, [initialMessages, initialSkills, initialProjects]);

    const unreadCount = messages.filter((m) => !m.isRead).length;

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
        if (!confirm("Are you sure you want to delete this message?")) return;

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
        if (!confirm("Are you sure you want to delete this skill?")) return;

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
        if (!confirm("Are you sure you want to delete this project?")) return;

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

            <Tabs defaultValue="messages">
                <TabsList>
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
                            <div className="grid gap-4">
                                {skills.map((skill: any) => (
                                    <div key={skill._id} className="flex items-center justify-between border p-4 rounded">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-neutral-800 rounded flex items-center justify-center">?</div>
                                            <div>
                                                <p className="font-bold">{skill.name}</p>
                                                <p className="text-sm text-neutral-400">{skill.category}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <EditSkillDialog skill={skill} />
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-red-500"
                                                onClick={() => handleDeleteSkill(skill._id)}
                                            >
                                                Delete
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="projects">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>All Projects</CardTitle>
                            <AddProjectDialog />
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-4">
                                {projects.map((project: any) => (
                                    <div key={project._id} className="flex items-center justify-between border p-4 rounded">
                                        <div>
                                            <p className="font-bold">{project.title}</p>
                                            <p className="text-sm text-neutral-400">{project.tech_stack?.join(", ")}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <EditProjectDialog project={project} />
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-red-500"
                                                onClick={() => handleDeleteProject(project._id)}
                                            >
                                                Delete
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="settings">
                    <div className="grid gap-4 max-w-2xl">
                        <SiteConfigForm />
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
