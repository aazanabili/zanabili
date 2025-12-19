"use server";

import dbConnect from "@/lib/db";
import Replicate from "replicate";
import fs from "fs";
import path from "path";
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
        const output = await replicate.run(
            "stability-ai/sdxl:39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b",
            {
                input: {
                    image: imageInput,
                    prompt: "Professional CV headshot, man in a formal dark business suit, white shirt, tie, studio lighting, 4k, realistic, high quality, 8k",
                    negative_prompt: "deformed, distorted, disfigured, low quality, bad anatomy, cartoon, anime, illustration, drawing",
                    prompt_strength: 0.65,
                    strength: 0.5,
                    num_inference_steps: 30
                }
            }
        );

        console.log("Replicate Output:", output);

        // Output is usually an array of URLs
        if (Array.isArray(output) && output.length > 0) {
            const newImageUrl = output[0] as string;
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
