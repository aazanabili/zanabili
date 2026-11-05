
import 'server-only';
import fs from 'fs';
import path from 'path';
import os from 'os';

// ---- AI provider (OpenAI-compatible chat/completions) ----
// Fully manual configuration via .env: any OpenAI-compatible provider works
// (OpenCode Go, Ollama, MiniMax, OpenRouter, Groq, DeepSeek, ...).
//   AI_PROVIDER_URL - base URL, e.g. https://opencode.ai/zen/go/v1 or
//                     http://localhost:11434/v1 (Ollama). Optional; when empty
//                     defaults to the OpenCode Go endpoint.
//   AI_MODEL        - model id, e.g. deepseek-v4.1-flash, llama3.1 (required)
//   AI_API_KEY      - bearer token (optional: local providers like Ollama
//                     run without one; OPENCODE_API_KEY is also accepted)
const DEFAULT_AI_PROVIDER_URL = "https://opencode.ai/zen/go/v1";
const AI_TIMEOUT_MS = 120_000;

function getAIConfig() {
    const baseUrl = (process.env.AI_PROVIDER_URL || DEFAULT_AI_PROVIDER_URL).replace(/\/+$/, "");
    // Accept either a base URL (…/v1) or a full endpoint URL (…/chat/completions).
    const endpoint = baseUrl.endsWith("/chat/completions") ? baseUrl : `${baseUrl}/chat/completions`;
    const model = process.env.AI_MODEL;
    const apiKey = process.env.AI_API_KEY || process.env.OPENCODE_API_KEY;
    return { endpoint, model, apiKey };
}

{
    const { model } = getAIConfig();
    if (!model && process.env.npm_lifecycle_event !== 'build') {
        console.warn("AI translation is not configured: set AI_MODEL (and optionally AI_PROVIDER_URL / AI_API_KEY) in .env.");
    }
}

/**
 * Calls an OpenAI-compatible chat/completions endpoint and returns the
 * assistant text. The API key (when set) is sent only in the Authorization
 * header and is never logged.
 */
async function callAI(prompt: string): Promise<string> {
    const { endpoint, model, apiKey } = getAIConfig();
    if (!model) throw new Error("AI_MODEL is not set in environment variables.");

    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (apiKey) headers["Authorization"] = `Bearer ${apiKey}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);
    try {
        const response = await fetch(endpoint, {
            method: "POST",
            headers,
            body: JSON.stringify({
                model,
                messages: [{ role: "user", content: prompt }],
                temperature: 0.2,
            }),
            signal: controller.signal,
        });

        if (!response.ok) {
            const body = await response.text().catch(() => "");
            throw new Error(`AI provider returned ${response.status}: ${body.slice(0, 300)}`);
        }

        const data = await response.json();
        const content = data?.choices?.[0]?.message?.content;
        if (typeof content !== "string" || !content.trim()) {
            throw new Error("AI provider returned an empty completion.");
        }
        return content;
    } finally {
        clearTimeout(timer);
    }
}

// Validation constants
const WORD_COUNT_THRESHOLD_PERCENT = 0.5; // Translation must possess at least 50% of original words
const MAX_RETRIES = 2;
// User requested approx 600 words. Avg English word is 5 chars + 1 space = 6. 
// 600 * 6 = 3600 chars. 
// To be safe and ensure "at least 5 parts" for large texts (e.g. 2000 words), 
// 2000 words / 5 = 400 words/chunk. 400 * 6 = 2400 chars.
// Let's set limit to 2500 chars.
const CHUNK_SIZE_TEXT = 15000; // Increased to reduce API calls (Gemini context is large)
const CHUNK_SIZE_HTML = 20000; // HTML has overhead, increased significantly

function getWordCount(text: string): number {
    return text.trim().split(/\s+/).length;
}

/**
 * Translates a given text to the target language.
 * Uses temporary files and validation to ensure completeness.
 */
export async function translateText(text: string, targetLanguage: string): Promise<string> {
    if (!text || !text.trim()) return "";

    // 1. Chunking
    const parts = text.split('\n\n');
    const chunks: string[] = [];
    let currentChunk = "";

    // Force strict chunking
    for (const part of parts) {
        if ((currentChunk + "\n\n" + part).length > CHUNK_SIZE_TEXT) {
            if (currentChunk) chunks.push(currentChunk);
            currentChunk = part;
        } else {
            currentChunk = currentChunk ? currentChunk + "\n\n" + part : part;
        }
    }
    if (currentChunk) chunks.push(currentChunk);

    // If still have very huge chunks (single paragraph > chunk size), split by sentence
    const finalChunks: string[] = [];
    for (const chunk of chunks) {
        if (chunk.length > CHUNK_SIZE_TEXT * 1.2) {
            // Split by period
            const sentences = chunk.split('. ');
            let subChunk = "";
            for (const s of sentences) {
                if ((subChunk + ". " + s).length > CHUNK_SIZE_TEXT) {
                    finalChunks.push(subChunk);
                    subChunk = s;
                } else {
                    subChunk = subChunk ? subChunk + ". " + s : s;
                }
            }
            if (subChunk) finalChunks.push(subChunk);
        } else {
            finalChunks.push(chunk);
        }
    }

    console.log(`[Translate Text] Splitting text into ${finalChunks.length} chunks.`);

    // 2. Processing with Temp Files
    const tempDir = os.tmpdir();
    const sessionId = Date.now().toString() + Math.random().toString(36).substring(7);
    const translatedFilePaths: string[] = [];

    try {
        for (let i = 0; i < finalChunks.length; i++) {
            const chunk = finalChunks[i];
            const result = await translateChunkWithRetry(chunk, targetLanguage, false);

            const tempFilePath = path.join(tempDir, `portfolio - trans - ${sessionId} -${i}.txt`);
            await fs.promises.writeFile(tempFilePath, result, 'utf-8');
            translatedFilePaths.push(tempFilePath);

            console.log(`[Translate Text] Chunk ${i + 1}/${finalChunks.length} processed and saved.`);
        }

        // 3. Assemble
        let fullTranslation = "";
        for (const filePath of translatedFilePaths) {
            const content = await fs.promises.readFile(filePath, 'utf-8');
            fullTranslation += (fullTranslation ? "\n\n" : "") + content;
        }

        return fullTranslation;
    } catch (e) {
        console.error("Translation pipeline failed:", e);
        return text; // Fallback
    } finally {
        // 4. Cleanup
        for (const filePath of translatedFilePaths) {
            try {
                if (fs.existsSync(filePath)) await fs.promises.unlink(filePath);
            } catch (err) { console.error("Error deleting temp file:", err); }
        }
    }
}

async function translateChunkWithRetry(chunk: string, targetLanguage: string, isHtml: boolean): Promise<string> {
    const sourceWordCount = getWordCount(isHtml ? chunk.replace(/<[^>]*>/g, '') : chunk);

    // Tiny chunks don't need validation
    if (sourceWordCount < 5) {
        return isHtml ? translateHtmlChunk(chunk, targetLanguage) : translateTextChunk(chunk, targetLanguage);
    }

    let attempt = 0;
    while (attempt <= MAX_RETRIES) {
        attempt++;
        const result = isHtml
            ? await translateHtmlChunk(chunk, targetLanguage)
            : await translateTextChunk(chunk, targetLanguage);

        const resultWordCount = getWordCount(isHtml ? result.replace(/<[^>]*>/g, '') : result);

        // Validation
        const ratio = resultWordCount / sourceWordCount;
        if (ratio >= WORD_COUNT_THRESHOLD_PERCENT) {
            return result;
        }

        console.warn(`[Translation Warning] Attempt ${attempt} failed validation. Source words: ${sourceWordCount}, Translated: ${resultWordCount}. Retrying...`);
    }

    console.error("[Translation Error] All retries failed validation. Returning best effort (last attempt).");
    // In a worst case, we might want to return original just to not lose info, but let's return the translation even if short
    // as it might be just very efficient language. But for safety, if it's drastically short (< 10%), return original?
    // Let's settle on returning the LAST result.
    return isHtml ? await translateHtmlChunk(chunk, targetLanguage) : await translateTextChunk(chunk, targetLanguage);
}

async function translateTextChunk(text: string, targetLanguage: string): Promise<string> {
    try {
        const prompt = `You are a professional translator. Translate the following text into ${targetLanguage}.
        Return ONLY the translated text. Do NOT add quotes, backticks, or explanations.

        Text: ${text}`;

        let resultText = (await callAI(prompt)).trim();
        resultText = resultText.replace(/^```[a-z]*\n?/i, "").replace(/\n?```$/i, "").trim();
        return resultText || text;
    } catch (error) {
        console.error("Error translating text chunk:", error);
        return text;
    }
}

/**
 * Translates values of a JSON object to the target language, preserving keys.
 * Handles nested objects.
 */
export async function translateObject(obj: any, targetLanguage: string): Promise<any> {
    if (!obj) return {};

    try {
        const prompt = `
    You are a professional translator. 
    Translate the values of the following JSON object to ${targetLanguage}.
    Preserve all keys and the structure exactly. 
    Do not translate value if it looks like a code, id, url or specific technical term that should be kept in English.
    Return ONLY the JSON string, no markdown formatting.
    
    JSON:
    ${JSON.stringify(obj, null, 2)}
    `;

        let text = (await callAI(prompt)).trim();

        // Clean up potential markdown code blocks
        if (text.startsWith("```json")) {
            text = text.replace(/^```json\n/, "").replace(/\n```$/, "");
        } else if (text.startsWith("```")) {
            text = text.replace(/^```\n/, "").replace(/\n```$/, "");
        }

        return JSON.parse(text);
    } catch (error) {
        console.error("Error translating object:", error);
        return obj; // Fallback
    }
}

/**
 * Translates HTML content to the target language, preserving HTML tags.
 * Uses stricter chunking and files.
 */
export async function translateHtml(html: string, targetLanguage: string): Promise<string> {
    if (!html) return "";

    const splitRegex = /(<\/(?:p|div|h[1-6]|ul|ol|li|blockquote|pre|table|section|article|tr|tbody|thead|th|td)>)/i;
    const parts = html.split(splitRegex);

    let chunks: string[] = [];
    let currentChunk = "";

    // 1. Strict Chunking
    for (let i = 0; i < parts.length; i++) {
        const part = parts[i];

        // If the part itself is HUGE (e.g. a single paragraph of 5000 chars or a complex container), split it internally
        if (part.length > CHUNK_SIZE_HTML) {
            // Safer splitting: Split by closing bracket `>` of tags to ensure we don't break attributes (like .jpg)
            // validation: part.split(/(>)/) keeps the `>` in the array.
            const subParts = part.split(/(>)/);

            let subChunk = "";
            for (let j = 0; j < subParts.length; j++) {
                const sub = subParts[j];
                // Re-attach the delimiter `>` to the previous part if possible, or process sequentially
                // split(/(>)/) output: ["<div", ">", "content", "", ...]

                // If sub is just ">", append to subChunk and continue, don't split there unless limit reached
                if (sub === ">") {
                    subChunk += sub;
                    continue;
                }

                if ((currentChunk + subChunk + sub).length > CHUNK_SIZE_HTML) {
                    // Try to flush what we have
                    if (currentChunk.length > 0) {
                        chunks.push(currentChunk);
                        currentChunk = "";
                    }

                    // If subChunk itself is big (accumulated), push it
                    if (subChunk.length > 0) {
                        if (subChunk.length > CHUNK_SIZE_HTML) {
                            // If subChunk is massive (huge text without tags), split by newlines as last resort
                            // This happens if we have 5000 chars of pure text.
                            const textParts = subChunk.match(/[^.]+[\.]+(\s|$)|[^.]+$|[\s\S]{1,2000}/g) || [subChunk];
                            for (const tp of textParts) chunks.push(tp);
                            subChunk = "";
                        } else {
                            chunks.push(subChunk);
                            subChunk = "";
                        }
                    }

                    // Add current sub
                    subChunk += sub;
                } else {
                    subChunk += sub;
                }
            }
            if (subChunk) currentChunk += subChunk;

        } else {
            if ((currentChunk + part).length > CHUNK_SIZE_HTML && currentChunk.length > 0) {
                if (part.match(splitRegex)) {
                    currentChunk += part; // Add closing tag
                    chunks.push(currentChunk);
                    currentChunk = "";
                } else {
                    chunks.push(currentChunk);
                    currentChunk = part;
                }
            } else {
                currentChunk += part;
            }
        }

        // Safety valve check
        if (currentChunk.length > CHUNK_SIZE_HTML * 1.5) {
            chunks.push(currentChunk);
            currentChunk = "";
        }
    }
    if (currentChunk) chunks.push(currentChunk);
    chunks = chunks.filter(c => c.trim().length > 0);

    console.log(`[Translate HTML] Split HTML into ${chunks.length} chunks.`);

    // 2. Processing with Temp Files
    const tempDir = os.tmpdir();
    const sessionId = Date.now().toString() + Math.random().toString(36).substring(7);
    const translatedFilePaths: string[] = [];

    try {
        for (let i = 0; i < chunks.length; i++) {
            const chunk = chunks[i];
            const result = await translateChunkWithRetry(chunk, targetLanguage, true);

            const tempFilePath = path.join(tempDir, `portfolio-trans-html-${sessionId}-${i}.txt`);
            await fs.promises.writeFile(tempFilePath, result, 'utf-8');
            translatedFilePaths.push(tempFilePath);

            console.log(`[Translate HTML] Chunk ${i + 1}/${chunks.length} processed and saved.`);
        }

        // 3. Assemble
        let fullTranslation = "";
        for (const filePath of translatedFilePaths) {
            const content = await fs.promises.readFile(filePath, 'utf-8');
            fullTranslation += content;
        }

        return fullTranslation;
    } catch (e) {
        console.error("HTML Translation pipeline failed:", e);
        return html;
    } finally {
        // 4. Cleanup
        for (const filePath of translatedFilePaths) {
            try {
                if (fs.existsSync(filePath)) await fs.promises.unlink(filePath);
            } catch (err) { console.error("Error deleting temp file:", err); }
        }
    }
}


async function translateHtmlChunk(html: string, targetLanguage: string): Promise<string> {
    try {
        const prompt = `You are a professional translator.
        Translate the following HTML content into ${targetLanguage}.
        Maintain all HTML tags, structure, and attributes exactly.
        Only translate the human-readable text content.
        Do NOT add any explanations or markdown formatting.
        Return ONLY the resulting HTML string.

        HTML content:
        ${html}`;

        let text = (await callAI(prompt)).trim();

        text = text.replace(/^```[a-z]*\n?/i, "").replace(/\n?```$/i, "").trim();

        if (!html.toLowerCase().includes("<html") && text.toLowerCase().includes("<html")) {
            const bodyMatch = text.match(/<body[^>]*>([\s\S]*)<\/body>/i);
            if (bodyMatch) text = bodyMatch[1].trim();
        }

        return text || html;
    } catch (error) {
        console.error("Error translating HTML chunk:", error);
        return html;
    }
}

/**
 * Helper to translate a localized field (en, ar, de) if 'en' is present and others are missing.
 */
export async function translateLocalizedField(
    field: { en: string; ar?: string; de?: string },
    isHtml: boolean = false
) {
    if (!field) return field;

    const langs: (keyof typeof field)[] = ['en', 'ar', 'de'];

    // Find source language (first one that has content)
    const sourceLang = langs.find(lang => {
        const val = field[lang];
        if (!val || val.trim().length === 0) return false;
        if (isHtml) {
            const textOnly = val.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
            return textOnly.length > 0;
        }
        return true;
    });

    if (!sourceLang) {
        // console.log("Translation skipped: No source content found.");
        return field;
    }

    // Find missing languages
    const targetLangs = langs.filter(lang => {
        const val = field[lang];
        if (!val || val.trim().length === 0) return true;
        if (isHtml) {
            const textOnly = val.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
            return textOnly.length === 0;
        }
        return false;
    });

    if (targetLangs.length === 0) return field; // All present

    const sourceText = field[sourceLang]!;
    const sourceLangName = sourceLang === 'en' ? 'English' : sourceLang === 'ar' ? 'Arabic' : 'German';

    console.log(`Translating field from ${sourceLang} to ${targetLangs.join(', ')}...`);

    for (const targetLang of targetLangs) {
        const targetLangName = targetLang === 'en' ? 'English' : targetLang === 'ar' ? 'Arabic' : 'German';

        if (isHtml) {
            field[targetLang] = await translateHtml(sourceText, targetLangName);
        } else {
            field[targetLang] = await translateText(sourceText, targetLangName);
        }
    }

    return field;
}

