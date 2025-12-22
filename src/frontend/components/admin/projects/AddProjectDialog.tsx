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
import { addProject } from "@/backend/actions/projects";
import { ProjectForm } from "@/frontend/components/admin/projects/ProjectForm";
import { ScrollArea } from "@/frontend/components/ui/scroll-area";

export function AddProjectDialog() {
    const [open, setOpen] = useState(false);

    async function handleSubmit(data: any) {
        const result = await addProject(data);
        if (result?.success) {
            setOpen(false);
        } else {
            alert(result?.error || "Failed to add project");
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen} modal={false}>
            <DialogTrigger asChild>
                <Button>Add Project</Button>
            </DialogTrigger>
            <DialogContent
                className="!w-screen !h-screen !max-w-none flex flex-col p-0 !rounded-none !border-0 bg-background"
                onInteractOutside={(e) => e.preventDefault()}
                onPointerDownOutside={(e) => e.preventDefault()}
                onFocusOutside={(e) => e.preventDefault()}
            >
                <DialogHeader className="px-6 py-4 border-b">
                    <DialogTitle>Add New Project</DialogTitle>
                    <div className="sr-only">Fill in the details for the new project.</div>
                </DialogHeader>
                <ScrollArea className="flex-1 p-6">
                    <ProjectForm
                        onSubmit={handleSubmit}
                        submitLabel="Add Project"
                    />
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}
