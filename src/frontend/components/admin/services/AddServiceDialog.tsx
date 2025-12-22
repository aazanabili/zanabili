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
import { addService } from "@/backend/actions/services";
import { ServiceForm } from "@/frontend/components/admin/services/ServiceForm";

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
                    <div className="sr-only">Fill in the details for the new service.</div>
                </DialogHeader>
                <ServiceForm
                    onSubmit={handleSubmit}
                    submitLabel="Add Service"
                />
            </DialogContent>
        </Dialog>
    );
}
