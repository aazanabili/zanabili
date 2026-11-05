/**
 * The project model stores a single rich-text body (`description`).
 * There are no dedicated "challenge / approach / result" fields, so the case-study
 * narrative is derived from the headings and images the author actually wrote
 * inside that body. Nothing is invented: a body without headings yields one
 * chapter titled "Overview", and a body without images yields no image blocks.
 */

export type NarrativeItem =
    | { type: "text"; html: string }
    | { type: "image"; src: string; alt: string };

export type NarrativeChapter = {
    title: string;
    items: NarrativeItem[];
};

const IMAGE_TAG = /<img\b[^>]*>/i;
const HEADING_TAG = /<h[1-3]\b[^>]*>[\s\S]*?<\/h[1-3]>/i;

const ENTITIES: Record<string, string> = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&#39;": "'",
    "&nbsp;": " ",
};

function stripTags(html: string): string {
    return html
        .replace(/<[^>]*>/g, "")
        .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m) => ENTITIES[m] ?? m)
        .replace(/\s+/g, " ")
        .trim();
}

function attr(tag: string, name: string): string {
    // Anchor to an attribute boundary so `data-src` never matches `src`.
    const match = tag.match(new RegExp(`(?:^|[\\s"'])${name}\\s*=\\s*["']([^"']*)["']`, "i"));
    return match ? match[1] : "";
}

/**
 * Split sanitized rich text into chapters (one per author heading) whose items
 * alternate between text chunks and embedded images, preserving document order.
 */
export function parseNarrative(html: string, fallbackTitle: string): NarrativeChapter[] {
    if (!html) return [];

    const chapters: NarrativeChapter[] = [];
    let current: NarrativeChapter | null = null;

    const ensureChapter = (): NarrativeChapter => {
        if (!current) {
            current = { title: fallbackTitle, items: [] };
            chapters.push(current);
        }
        return current;
    };

    for (const chunk of html.split(/(<img\b[^>]*>)/i)) {
        if (!chunk) continue;

        if (IMAGE_TAG.test(chunk)) {
            const src = attr(chunk, "src");
            if (src) {
                ensureChapter().items.push({ type: "image", src, alt: attr(chunk, "alt") });
            }
            continue;
        }

        for (const part of chunk.split(/(<h[1-3]\b[^>]*>[\s\S]*?<\/h[1-3]>)/i)) {
            if (!part.trim()) continue;

            if (HEADING_TAG.test(part)) {
                const text = stripTags(part);
                current = { title: text || fallbackTitle, items: [] };
                chapters.push(current);
                continue;
            }

            ensureChapter().items.push({ type: "text", html: part });
        }
    }

    return chapters;
}
