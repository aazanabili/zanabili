
import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.warn("GEMINI_API_KEY is not set in environment variables.");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "DUMMY_KEY");

function getModel() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.warn("GEMINI_API_KEY is not set.");
    }
    const ai = new GoogleGenerativeAI(apiKey || "DUMMY_KEY");
    return ai.getGenerativeModel({ model: "gemini-2.0-flash" });
}

/**
 * Translates a given text to the target language.
 */
export async function translateText(text: string, targetLanguage: string): Promise<string> {
    if (!text) return "";

    try {
        const model = getModel();
        const prompt = `Translate the following text to ${targetLanguage}. Return ONLY the translated text, no markdown, no explanations.\n\nText: "${text}"`;
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text().trim();
    } catch (error) {
        console.error("Error translating text with Gemini:", error);
        return text; // Fallback to original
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

        const model = getModel();
        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text().trim();

        // Clean up potential markdown code blocks
        if (text.startsWith("```json")) {
            text = text.replace(/^```json\n/, "").replace(/\n```$/, "");
        } else if (text.startsWith("```")) {
            text = text.replace(/^```\n/, "").replace(/\n```$/, "");
        }

        return JSON.parse(text);
    } catch (error) {
        console.error("Error translating object with Gemini:", error);
        return obj; // Fallback
    }
}

/**
 * Translates HTML content to the target language, preserving HTML tags.
 */
export async function translateHtml(html: string, targetLanguage: string): Promise<string> {
    if (!html) return "";

    try {
        const prompt = `
    You are a professional translator.
    Translate the following HTML content to ${targetLanguage}.
    Do NOT translate HTML tags, class names, IDs, or data attributes. Only translate the visible text content.
    Return ONLY the translated HTML string. Do not wrap it in markdown code blocks.

    HTML:
    ${html}
    `;

        const model = getModel();
        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text().trim();

        // Clean up potential markdown code blocks
        if (text.startsWith("```html")) {
            text = text.replace(/^```html\n/, "").replace(/\n```$/, "");
        } else if (text.startsWith("```")) {
            text = text.replace(/^```\n/, "").replace(/\n```$/, "");
        }

        return text;
    } catch (error) {
        console.error("Error translating HTML with Gemini:", error);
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
    const sourceLang = langs.find(lang => field[lang] && field[lang].trim().length > 0);

    if (!sourceLang) return field; // No content at all

    // Find missing languages
    const targetLangs = langs.filter(lang => !field[lang] || field[lang].trim().length === 0);

    if (targetLangs.length === 0) return field; // All present

    const sourceText = field[sourceLang]!;
    const sourceLangName = sourceLang === 'en' ? 'English' : sourceLang === 'ar' ? 'Arabic' : 'German';

    for (const targetLang of targetLangs) {
        const targetLangName = targetLang === 'en' ? 'English' : targetLang === 'ar' ? 'Arabic' : 'German';

        if (isHtml) {
            field[targetLang] = await translateHtml(sourceText, targetLangName);
        } else {
            // If source is not English, we modify the prompt slightly via translateText logic or specific call
            // But translateText takes a targetLanguage string. The prompt inside says "Translate the following text to X".
            // It implicitly handles any source language because Gemini is multimodal/multilingual.
            field[targetLang] = await translateText(sourceText, targetLangName);
        }
    }

    return field;
}
