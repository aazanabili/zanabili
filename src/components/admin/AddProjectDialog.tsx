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
import { addProject } from "@/actions/admin";
import { ImageUpload } from "@/components/admin/ImageUpload";

export function AddProjectDialog() {
    const [open, setOpen] = useState(false);

    async function handleSubmit(formData: FormData) {
        const data = {
            title: formData.get("title"),
            description: { en: formData.get("description") }, // Simple default to EN
            tech_stack: (formData.get("tech_stack") as string).split(",").map(t => t.trim()),
            image: formData.get("image"),
            live_url: formData.get("live_url"),
            repo_url: formData.get("repo_url"),
        };
        await addProject(data);
        setOpen(false);
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>Add Project</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Add New Project</DialogTitle>
                </DialogHeader>
                <form action={handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="title">Title</Label>
                        <Input name="title" id="title" required />
                    </div>
                    <div>
                        <Label htmlFor="description">Description (EN)</Label>
                        <Textarea name="description" id="description" required />
                    </div>
                    <div>
                        <Label htmlFor="tech_stack">Tech Stack (comma separated)</Label>
                        <Input name="tech_stack" id="tech_stack" required />
                    </div>


                    // ...

                    <div>
                        <ImageUpload name="image" label="Project Image" />
                    </div>
                    <div className="flex gap-2">
                        <div className="flex-1">
                            <Label htmlFor="live_url">Live URL</Label>
                            <Input name="live_url" id="live_url" />
                        </div>
                        <div className="flex-1">
                            <Label htmlFor="repo_url">Repo URL</Label>
                            <Input name="repo_url" id="repo_url" />
                        </div>
                    </div>
                    <Button type="submit">Save</Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
