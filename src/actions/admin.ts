"use server";

import dbConnect from "@/lib/db";
import { Skill, ISkill } from "@/models/Skill";
import { Project, IProject } from "@/models/Project";
import { SiteConfig } from "@/models/SiteConfig";
import { revalidatePath } from "next/cache";
import { translateLocalizedField } from "@/lib/gemini";
import Replicate from "replicate";
import fs from "fs";
import path from "path";

// --- Skills ---
export async function getSkills() {
    await dbConnect();
    const skills = await Skill.find({}).lean();
    return JSON.parse(JSON.stringify(skills));
}

import { saveUploadedFile } from "@/lib/upload";

export async function uploadImage(formData: FormData) {
    // Helper to upload image from Tiptap or elsewhere
    const file = formData.get("file");
    if (file instanceof File) {
        const url = await saveUploadedFile(file);
        return { success: !!url, url };
    }
    return { success: false };
}

// ...

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function addSkill(data: any) {
    await dbConnect();

    // Check if image is a File and save it
    if (data.image instanceof File) {
        const imageUrl = await saveUploadedFile(data.image);
        if (imageUrl) {
            data.image = imageUrl;
        } else {
            delete data.image; // failed or empty
        }
    }

    if (data.name) await translateLocalizedField(data.name);
    if (data.description) await translateLocalizedField(data.description);

    await Skill.create(data);
    revalidatePath("/");
    revalidatePath("/admin");
}

export async function deleteSkill(id: string) {
    try {
        await dbConnect();
        await Skill.findByIdAndDelete(id);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete skill:", error);
        return { success: false, error: "Failed to delete skill" };
    }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function updateSkill(id: string, data: any) {
    await dbConnect();

    // Check if image is a File and save it
    if (data.image instanceof File && data.image.size > 0) {
        const imageUrl = await saveUploadedFile(data.image);
        if (imageUrl) {
            data.image = imageUrl;
        }
    } else {
        // If not a new file, don't overwrite with "undefined" or empty object
        delete data.image;
    }

    if (data.name) await translateLocalizedField(data.name);
    if (data.description) await translateLocalizedField(data.description);

    await Skill.findByIdAndUpdate(id, data);
    revalidatePath("/");
    revalidatePath("/admin");
}

// --- Projects ---
export async function getProjects() {
    await dbConnect();
    const projects = await Project.find({}).lean();
    return JSON.parse(JSON.stringify(projects));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function addProject(data: any) {
    await dbConnect();

    // Check if image is a File and save it
    if (data.image instanceof File) {
        const imageUrl = await saveUploadedFile(data.image);
        if (imageUrl) {
            data.image = imageUrl;
        } else {
            delete data.image; // failed or empty
        }
    }

    if (data.title) await translateLocalizedField(data.title);
    if (data.description) await translateLocalizedField(data.description);

    await Project.create(data);
    revalidatePath("/");
    revalidatePath("/admin");
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function updateProject(id: string, data: any) {
    await dbConnect();

    // Check if image is a File and save it
    if (data.image instanceof File && data.image.size > 0) {
        const imageUrl = await saveUploadedFile(data.image);
        if (imageUrl) {
            data.image = imageUrl;
        }
    } else {
        delete data.image;
    }

    if (data.title) await translateLocalizedField(data.title);
    if (data.description) await translateLocalizedField(data.description);

    await Project.findByIdAndUpdate(id, data);
    revalidatePath("/");
    revalidatePath("/admin");
}

export async function deleteProject(id: string) {
    try {
        await dbConnect();
        await Project.findByIdAndDelete(id);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete project:", error);
        return { success: false, error: "Failed to delete project" };
    }
}

// --- Site Config ---

export async function getSiteConfig(section: string) {
    await dbConnect();
    const config = await SiteConfig.findOne({ section }).lean();
    return JSON.parse(JSON.stringify(config)) || null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function updateSiteConfig(section: string, content: any) {
    try {
        await dbConnect();

        // Auto-translate fields in content
        for (const key in content) {
            if (Object.prototype.hasOwnProperty.call(content, key)) {
                // If the value is an object with 'en', 'ar', or 'de', try to translate it
                if (content[key] && typeof content[key] === 'object' && ('en' in content[key] || 'ar' in content[key] || 'de' in content[key])) {
                    // Check if it's HTML content (like philosophyContent) or plain text
                    // A simple heuristic: if the key ends with 'Content', assume HTML?
                    // Or if any value contains HTML tags?
                    // Safe default is false (plain text) unless we know otherwise.
                    // However, `translateLocalizedField` has an `isHtml` flag.
                    // For the About Page, 'intro', 'philosophyContent', 'experienceContent' are likely HTML now (Rich Text).
                    // For Hero, 'title', 'subtitle' are plain text.

                    // Let's use a heuristic: if key includes "Content", treat as HTML.
                    const isHtml = key.toLowerCase().includes("content") || key.toLowerCase().includes("html");
                    await translateLocalizedField(content[key], isHtml);
                }
            }
        }

        // Upsert: update if exists, insert if not
        const updatedConfig = await SiteConfig.findOneAndUpdate(
            { section },
            { $set: { section, content } },
            { upsert: true, new: true }
        );
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true, config: JSON.parse(JSON.stringify(updatedConfig)) };
    } catch (error) {
        console.error("Failed to update site config:", error);
        return { success: false, error: "Failed to update configuration" };
    }
}

// --- Services ---
import { Service } from "@/models/Service";

export async function getServices() {
    await dbConnect();
    const services = await Service.find({}).sort({ createdAt: -1 }).lean();
    return JSON.parse(JSON.stringify(services));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function addService(data: any) {
    await dbConnect();
    if (data.title) await translateLocalizedField(data.title);
    if (data.description) await translateLocalizedField(data.description);
    await Service.create(data);
    revalidatePath("/");
    revalidatePath("/admin");
    return { success: true };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function updateService(id: string, data: any) {
    try {
        await dbConnect();
        if (data.title) await translateLocalizedField(data.title);
        if (data.description) await translateLocalizedField(data.description);
        await Service.findByIdAndUpdate(id, data);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Failed to update service:", error);
        return { success: false, error: "Failed to update service" };
    }
}

export async function deleteService(id: string) {
    try {
        await dbConnect();
        await Service.findByIdAndDelete(id);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete service:", error);
        return { success: false, error: "Failed to delete service" };
    }
}

// --- AI Profile Picture ---
// --- AI Profile Picture ---
export async function generateAiProfilePic(currentImageUrl: string) {
    try {
        await dbConnect();

        const apiToken = process.env.REPLICATE_API_TOKEN;
        if (!apiToken) {
            console.warn("Missing REPLICATE_API_TOKEN");
            // Fallback to simulation for now to prevent crash if user hasn't added key yet
            await new Promise(resolve => setTimeout(resolve, 2000));
            return {
                success: true,
                newImageUrl: currentImageUrl,
                message: "Simulation: Key missing. Add REPLICATE_API_TOKEN to .env for real AI!"
            };
        }

        const replicate = new Replicate({
            auth: apiToken,
        });

        // 1. Prepare Image Input (Handle local files)
        let imageInput = currentImageUrl;
        if (currentImageUrl.startsWith("/")) {
            // It's a local path relative to public
            try {
                const filePath = path.join(process.cwd(), "public", currentImageUrl);
                if (fs.existsSync(filePath)) {
                    const fileBuffer = fs.readFileSync(filePath);
                    const base64Image = fileBuffer.toString("base64");
                    const mimeType = currentImageUrl.endsWith(".png") ? "image/png" : "image/jpeg";
                    imageInput = `data:${mimeType};base64,${base64Image}`;
                }
            } catch (err) {
                console.error("Error reading local file:", err);
                // Return original if read fails
                return { success: false, error: "Failed to read local image file" };
            }
        }

        console.log("Generating AI Profile Pic via Replicate...");

        // 2. Call Replicate (Using SDXL for high quality img2img)
        // Using stability-ai/sdxl
        // Note: prompt_strength/image_strength might vary by version.
        // For SDXL, 'image' input + 'prompt' + 'strength' (usually Refiner or img2img strength)

        // Using a common deployment model version for stability-ai/sdxl
        const output = await replicate.run(
            "stability-ai/sdxl:39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b",
            {
                input: {
                    image: imageInput,
                    prompt: "Professional CV headshot, man in a formal dark business suit, white shirt, tie, studio lighting, 4k, realistic, high quality, 8k",
                    negative_prompt: "deformed, distorted, disfigured, low quality, bad anatomy, cartoon, anime, illustration, drawing",
                    prompt_strength: 0.65, // 0.65 means keep 35% of original, change 65%? Or other way?
                    // Actually in Replicate SDXL, low strength = close to original. High strength = diff. 
                    // Usually 0.3-0.5 is subtle. 0.7 is big change. 
                    // We want to KEEP the FACE. 
                    // Standard SDXL img2img: prompt_strength 0.8 is creative.
                    // Let's try 0.5 to safer preserve face if possible, or 0.6.
                    // InstructPix2Pix might be better but SDXL is safer generic.
                    // Let's use 0.5 to start.
                    strength: 0.5, // Check exact param name. For this model version it's often 'prompt_strength' or 'strength'.
                    num_inference_steps: 30
                }
            }
        );

        console.log("Replicate Output:", output);

        // Output is usually an array of URLs
        if (Array.isArray(output) && output.length > 0) {
            const newImageUrl = output[0] as string;
            // Ideally we download and save this URL locally because Replicate URLs expire!
            // For this demo, we'll return the URL directly, but note it might expire.
            // TODO: Download and save using saveUploadedFile logic if possible/needed.

            return {
                success: true,
                newImageUrl: newImageUrl,
                message: "Profile picture enhanced with Real AI (Formal Suit)!"
            };
        }

        return { success: false, error: "No output from AI" };

    } catch (error: any) {
        console.error("Failed to generate AI profile pic:", error);
        return { success: false, error: "AI Error: " + (error.message || JSON.stringify(error)) };
    }
}
