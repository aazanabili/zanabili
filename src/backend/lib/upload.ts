import 'server-only';
import { writeFile, mkdir, unlink } from "fs/promises";
import { join } from "path";

export async function saveUploadedFile(file: File | null): Promise<string | undefined> {
    // 1. Validate File Existence
    if (!file || typeof file === "string") return undefined;

    // 2. Validate File Size (Max 10MB)
    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
        throw new Error("File size exceeds 5MB limit.");
    }

    // 3. Validate File Type (Strict Whitelist)
    const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/x-icon"];
    if (!ALLOWED_TYPES.includes(file.type)) {
        throw new Error("Invalid file type. Only images (JPG, PNG, WEBP, GIF, ICO) are allowed.");
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 4. Create unique filename
    const timestamp = Date.now();
    // Sanitize harder: Only alphanumeric, dots, and hyphens. Remove risky chars like / \ ..
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "").substring(0, 50);
    const filename = `${timestamp}-${safeName}`;

    // Ensure uploads dir exists
    const uploadDir = process.env.UPLOAD_DIR || join(process.cwd(), "uploads");
    try {
        await mkdir(uploadDir, { recursive: true });
    } catch (e) {
        // ignore if exists
    }

    const filepath = join(uploadDir, filename);
    await writeFile(filepath, buffer);

    return `/api/uploads/${filename}`;
}

export async function deleteFile(url: string | undefined): Promise<void> {
    if (!url || typeof url !== "string") return;

    // Support full URLs by extracting pathname
    let path = url;
    try {
        const urlObj = new URL(url, 'http://dummy.com'); // Base required for relative URLs if not full
        path = urlObj.pathname;
    } catch (e) {
        // ignore invalid format, treat as relative string
    }

    // Support both old (/uploads/) and new (/api/uploads/) paths
    let filename = "";
    if (path.startsWith("/api/uploads/")) {
        filename = path.replace("/api/uploads/", "");
    } else if (path.startsWith("/uploads/")) {
        filename = path.replace("/uploads/", "");
    } else {
        return;
    }

    const uploadDir = process.env.UPLOAD_DIR || join(process.cwd(), "uploads");
    // Also try public/uploads for old files if we want to be thorough, but let's stick to new system
    // Actually, if we switch systems, we might want to check both or just new. 
    // Let's stick to the new system path for now.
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
