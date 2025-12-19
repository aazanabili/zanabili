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
import { addSkill } from "@/actions/admin";
import { ImageUpload } from "@/components/admin/ImageUpload";

export function AddSkillDialog() {
    const [open, setOpen] = useState(false);

    async function handleSubmit(formData: FormData) {
        const data = {
            name: formData.get("name"),
            // Icon kept for backward compatibility/choice
            icon: formData.get("icon"),
            image: formData.get("image"),
            proficiency: Number(formData.get("proficiency")),
            category: formData.get("category"),
            description: { en: formData.get("description") }, // Saving EN description
        };
        await addSkill(data);
        setOpen(false);
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>Add Skill</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add New Skill</DialogTitle>
                </DialogHeader>
                <form action={handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="name">Name</Label>
                        <Input name="name" id="name" required />
                    </div>
                    <div>
                        <Label htmlFor="category">Category</Label>
                        <Input name="category" id="category" placeholder="frontend/backend" required />
                    </div>
                    <div>
                        <Label htmlFor="proficiency">Proficiency (0-100)</Label>
                        <Input type="number" name="proficiency" id="proficiency" min="0" max="100" required />
                    </div>
                    <div>
                        <Label htmlFor="icon">Icon (Lucide Name)</Label>
                        <Input name="icon" id="icon" placeholder="e.g. Code, Database" />
                    </div>


                    // ... inside component ...

                    <div>
                        <ImageUpload name="image" label="Skill Image" />
                    </div>
                    <div>
                        <Label htmlFor="description">Description (EN)</Label>
                        <Input name="description" id="description" placeholder="Short description..." />
                    </div>
                    <Button type="submit">Save</Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
