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
        slug: project.slug
    };

    async function handleSubmit(data: any) {
        await updateProject(project._id, data);
        setOpen(false);
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">Edit</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] overflow-y-auto max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Edit Project</DialogTitle>
                </DialogHeader>
                <ProjectForm
                    initialData={initialData}
                    onSubmit={handleSubmit}
                    submitLabel="Update Project"
                />
            </DialogContent>
        </Dialog>
    );
}
