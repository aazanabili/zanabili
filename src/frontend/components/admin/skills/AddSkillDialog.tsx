"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/frontend/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/frontend/components/ui/dialog";
import { addSkill } from "@/backend/actions/skills";
import { SkillForm } from "@/frontend/components/admin/skills/SkillForm";

export function AddSkillDialog() {
    const [open, setOpen] = useState(false);
    const router = useRouter();

    async function handleSubmit(data: any) {
        const result = await addSkill(data);
        if (result?.success) {
            setOpen(false);
            router.refresh();
        } else {
            alert(result?.error || "Failed to add skill");
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>Add Skill</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] overflow-y-auto max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Add New Skill</DialogTitle>
                    <div className="sr-only">Fill in the details for the new skill.</div>
                </DialogHeader>
                <SkillForm
                    onSubmit={handleSubmit}
                    submitLabel="Add Skill"
                />
            </DialogContent>
        </Dialog>
    );
}
