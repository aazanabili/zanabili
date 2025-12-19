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
import { addService } from "@/actions/features/services";
import { ServiceForm } from "@/components/admin/services/ServiceForm";

export function AddServiceDialog() {
    const [open, setOpen] = useState(false);

    async function handleSubmit(data: any) {
        await addService(data);
        setOpen(false);
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>Add Service</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] overflow-y-auto max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Add New Service</DialogTitle>
                </DialogHeader>
                <ServiceForm
                    onSubmit={handleSubmit}
                    submitLabel="Add Service"
                />
            </DialogContent>
        </Dialog>
    );
}
