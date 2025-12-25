
import 'server-only';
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
    if (!text || !text.trim()) return "";

    try {
        const model = getModel();
        const prompt = `You are a professional translator. Translate the following text into ${targetLanguage}. 
        Return ONLY the translated text. Do NOT add quotes, backticks, or explanations.

        Text: ${text}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let resultText = response.text().trim();

        // Clean up any accidental markdown
        resultText = resultText.replace(/^```[a-z]*\n?/i, "").replace(/\n?```$/i, "").trim();

        return resultText || text;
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
        const prompt = `You are a professional translator.
        Translate the following HTML content into ${targetLanguage}.
        Maintain all HTML tags, structure, and attributes exactly.
        Only translate the human-readable text content.
        Do NOT add any explanations or markdown formatting.
        Return ONLY the resulting HTML string.

        HTML content:
        ${html}`;

        const model = getModel();
        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text().trim();

        // More robust cleanup for markdown backticks and language identifiers
        text = text.replace(/^```[a-z]*\n?/i, "").replace(/\n?```$/i, "").trim();

        // If it still contains <html> tags that were added by AI, strip them if the original didn't have them
        if (!html.toLowerCase().includes("<html") && text.toLowerCase().includes("<html")) {
            const bodyMatch = text.match(/<body[^>]*>([\s\S]*)<\/body>/i);
            if (bodyMatch) text = bodyMatch[1].trim();
        }

        return text || html;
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
