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
import { addProject } from "@/backend/actions/features/projects";
import { ProjectForm } from "@/frontend/components/admin/projects/ProjectForm";

export function AddProjectDialog() {
    const [open, setOpen] = useState(false);

    async function handleSubmit(data: any) {
        await addProject(data);
        setOpen(false);
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>Add Project</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] overflow-y-auto max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Add New Project</DialogTitle>
                </DialogHeader>
                <ProjectForm
                    onSubmit={handleSubmit}
                    submitLabel="Add Project"
                />
            </DialogContent>
        </Dialog>
    );
}
