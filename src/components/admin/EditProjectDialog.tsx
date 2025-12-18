"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateProject } from "@/actions/admin";

export function EditProjectDialog({ project }: { project: any }) {
    const [open, setOpen] = useState(false);

    async function handleSubmit(formData: FormData) {
        const data = {
            title: formData.get("title"),
            // Handling nested description appropriately would require more logic for multi-lang.
            // For partial edits, we usually need to fetch the existing object or handle deep merge.
            // Here we simplify by updating the 'en' description for demo.
            description: { en: formData.get("description") },
            tech_stack: (formData.get("tech_stack") as string).split(",").map(t => t.trim()),
            image: formData.get("image"),
            live_url: formData.get("live_url"),
            repo_url: formData.get("repo_url"),
        };
        await updateProject(project._id, data);
        setOpen(false);
    }

    // Helper to safely get EN description
    const enDesc = project.description?.en || project.description?.["en"] || "";

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">Edit</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Edit Project</DialogTitle>
                </DialogHeader>
                <form action={handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="edit-title">Title</Label>
                        <Input name="title" id="edit-title" defaultValue={project.title} required />
                    </div>
                    <div>
                        <Label htmlFor="edit-description">Description (EN)</Label>
                        <Textarea name="description" id="edit-description" defaultValue={enDesc} required />
                    </div>
                    <div>
                        <Label htmlFor="edit-tech_stack">Tech Stack (comma separated)</Label>
                        <Input name="tech_stack" id="edit-tech_stack" defaultValue={project.tech_stack?.join(", ")} required />
                    </div>
                    <div>
                        <Label htmlFor="edit-image">Image URL</Label>
                        <Input name="image" id="edit-image" defaultValue={project.image} required />
                    </div>
                    <div className="flex gap-2">
                        <div className="flex-1">
                            <Label htmlFor="edit-live_url">Live URL</Label>
                            <Input name="live_url" id="edit-live_url" defaultValue={project.live_url} />
                        </div>
                        <div className="flex-1">
                            <Label htmlFor="edit-repo_url">Repo URL</Label>
                            <Input name="repo_url" id="edit-repo_url" defaultValue={project.repo_url} />
                        </div>
                    </div>
                    <Button type="submit">Update</Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
