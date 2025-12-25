"use client";

import { useState } from "react";
import { Button } from "@/frontend/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/frontend/components/ui/dialog";
import { updateProject } from "@/backend/actions/projects";
import { ProjectForm } from "@/frontend/components/admin/projects/ProjectForm";
import { ScrollArea } from "@/frontend/components/ui/scroll-area";

export function EditProjectDialog({ project }: { project: any }) {
    const [open, setOpen] = useState(false);

    const getValue = (field: any, lang: string) => {
        if (typeof field === 'string') return lang === 'en' ? field : "";
        return field?.[lang] || "";
    };

    const initialData = {
        title: {
            en: getValue(project.title, 'en'),
            ar: getValue(project.title, 'ar'),
            de: getValue(project.title, 'de')
        },
        description: {
            en: getValue(project.description, 'en'),
            ar: getValue(project.description, 'ar'),
            de: getValue(project.description, 'de')
        },
        tech_stack: Array.isArray(project.tech_stack) ? project.tech_stack.join(", ") : project.tech_stack,
        live_url: project.live_url,
        repo_url: project.repo_url,
        image: project.image,
        slug: project.slug || project._id // Fallback to ID if slug missing, though slug is preferred
    };

    async function handleSubmit(data: any) {
        const result = await updateProject(project._id, data);
        if (result?.success) {
            setOpen(false);
        } else {
            alert(result?.error || "Failed to update project");
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen} modal={false}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">Edit</Button>
            </DialogTrigger>
            <DialogContent
                className="!w-screen !h-screen !max-w-none flex flex-col p-0 !rounded-none !border-0 bg-background"
                onInteractOutside={(e) => e.preventDefault()}
                onPointerDownOutside={(e) => e.preventDefault()}
                onFocusOutside={(e) => e.preventDefault()}
            >
                <DialogHeader className="px-6 py-4 border-b">
                    <DialogTitle>Edit Project</DialogTitle>
                    <div className="sr-only">Make changes to the project details here.</div>
                </DialogHeader>
                <ScrollArea className="flex-1 p-6">
                    <ProjectForm
                        initialData={initialData}
                        onSubmit={handleSubmit}
                        submitLabel="Update Project"
                    />
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}
