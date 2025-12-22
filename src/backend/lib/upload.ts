import { writeFile, mkdir, unlink } from "fs/promises";
import { join } from "path";

export async function saveUploadedFile(file: File | null): Promise<string | undefined> {
    if (!file || typeof file === "string") return undefined;

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Create unique filename
    const timestamp = Date.now();
    const filename = `${timestamp}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "")}`;

    // Ensure uploads dir exists
    const uploadDir = join(process.cwd(), "public", "uploads");
    try {
        await mkdir(uploadDir, { recursive: true });
    } catch (e) {
        // ignore if exists
    }

    const filepath = join(uploadDir, filename);
    await writeFile(filepath, buffer);

    return `/uploads/${filename}`;
}

export async function deleteFile(url: string | undefined): Promise<void> {
    if (!url || typeof url !== "string" || !url.startsWith("/uploads/")) return;

    // Extract filename from URL (e.g., /uploads/123-img.jpg -> 123-img.jpg)
    const filename = url.replace("/uploads/", "");
    const uploadDir = process.env.UPLOAD_DIR || join(process.cwd(), "public", "uploads");
    const filepath = join(uploadDir, filename);

    try {
        await unlink(filepath);
    } catch (e) {
        // Silent fail if file doesn't exist (ENOENT)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if ((e as any).code === "ENOENT") {
            return;
        }
        // Log other errors
        console.warn(`Could not delete file at ${filepath}:`, (e as Error).message);
    }
}
