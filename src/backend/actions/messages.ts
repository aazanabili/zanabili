"use server";

import { requireAuth } from "@/backend/lib/auth";
import dbConnect from "@/backend/lib/db";
import { ContactLog } from "@/backend/models/ContactLog";
import { revalidatePath } from "next/cache";

export async function getMessages() {
    await requireAuth();
    await dbConnect();
    const messages = await ContactLog.find({}).sort({ isRead: 1, date: -1 }).lean();
    return JSON.parse(JSON.stringify(messages));
}

export async function toggleReadStatus(id: string, currentStatus: boolean) {
    await requireAuth();
    try {
        await dbConnect();
        console.log(`[Server] Toggling read status for ID: ${id}, Current: ${currentStatus} -> New: ${!currentStatus}`);

        const result = await ContactLog.findByIdAndUpdate(
            id,
            { isRead: !currentStatus },
            { new: true } // Return updated doc
        );

        if (!result) {
            console.error(`[Server] Message with ID ${id} not found.`);
            return { success: false, error: "Message not found" };
        }

        console.log(`[Server] Successfully updated message. New isRead: ${result.isRead}`);
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Failed to update message status:", error);
        return { success: false, error: "Failed to update status" };
    }
}

export async function deleteMessage(id: string) {
    await requireAuth();
    try {
        await dbConnect();
        await ContactLog.findByIdAndDelete(id);
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete message:", error);
        return { success: false, error: "Failed to delete message" };
    }
}
