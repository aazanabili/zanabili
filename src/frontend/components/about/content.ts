/**
 * Parsers that turn the admin-managed rich-text fields of the "about" site
 * config into structured, plain-text data for the redesigned About page.
 *
 * Everything here works on plain strings only — the resulting values are
 * rendered as React text nodes, so no `dangerouslySetInnerHTML` is needed.
 *
 * Robustness contract: these parsers run inside the RSC render path, so they
 * must never throw and must never silently drop content. Malformed markup
 * degrades to plain text instead of breaking the page.
 */

const ENTITIES: Record<string, string> = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&apos;": "'",
    "&#39;": "'",
    "&nbsp;": " ",
    "&mdash;": "—",
    "&ndash;": "–",
    "&middot;": "·",
    "&hellip;": "…",
};

const MAX_CODE_POINT = 0x10ffff;

function decodeEntities(text: string): string {
    return text.replace(/&(?:#[0-9]+|#[xX][0-9a-f]+|[a-z][a-z0-9]*);/gi, (match) => {
        const key = match.toLowerCase();
        if (ENTITIES[key]) return ENTITIES[key];

        const numeric = /^&#(\d+);$/.exec(key);
        if (numeric) {
            const codePoint = Number(numeric[1]);
            if (!Number.isInteger(codePoint) || codePoint < 0 || codePoint > MAX_CODE_POINT) {
                return match;
            }
            try {
                return String.fromCodePoint(codePoint);
            } catch {
                return match;
            }
        }

        const hex = /^&#x([0-9a-f]+);$/.exec(key);
        if (hex) {
            const codePoint = parseInt(hex[1], 16);
            if (!Number.isInteger(codePoint) || codePoint < 0 || codePoint > MAX_CODE_POINT) {
                return match;
            }
            try {
                return String.fromCodePoint(codePoint);
            } catch {
                return match;
            }
        }

        return match;
    });
}

/** Pictographs (emoji, flags, dingbats) that only decorate the source markup. */
const EMOJI_RE =
    /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu;

export function stripEmoji(text: string): string {
    return text.replace(EMOJI_RE, "").replace(/[ \t]{2,}/g, " ").trim();
}

/** Flatten an HTML fragment into readable plain text (block level → newlines). */
export function htmlToText(html: string): string {
    const flattened = decodeEntities(
        html
            // Script/style bodies are code, not copy — drop them entirely.
            .replace(/<(script|style)\b[^>]*>[\s\S]*?(?:<\/\1>|$)/gi, "")
            .replace(/<br\s*\/?>/gi, "\n")
            .replace(/<\/(p|div|li|ul|ol|h[1-6]|tr)>/gi, "\n")
            .replace(/<[^>]*>/g, "")
    );

    return flattened
        .replace(/[ \t\u00a0]+/g, " ")
        .replace(/ *\n */g, "\n")
        .replace(/\n{2,}/g, "\n")
        .trim();
}

/** Top-level <li> blocks of a fragment (nested lists stay inside their parent). */
function extractListItems(html: string): string[] {
    const items: string[] = [];
    const tagRe = /<(\/?)li\b[^>]*>/gi;
    let depth = 0;
    let start = -1;
    let match: RegExpExecArray | null;

    while ((match = tagRe.exec(html)) !== null) {
        if (match[1] === "/") {
            depth -= 1;
            if (depth === 0 && start !== -1) {
                items.push(html.slice(start, tagRe.lastIndex));
                start = -1;
            }
        } else {
            if (depth === 0) start = match.index;
            depth += 1;
        }
    }

    return items;
}

/** The content of a list item without its own <li> wrapper. */
function innerOfItem(item: string): string {
    return item.replace(/^<li\b[^>]*>/i, "").replace(/<\/li>$/i, "");
}

/* ── Hero bio ─────────────────────────────────────────────────────────────── */

export interface Bio {
    /** The professional one-liner (the bolded sentence in the bio field). */
    role: string;
    /** Short personal facts (born, nationality, …). */
    meta: string[];
}

export function parseBio(html: string): Bio {
    const strong = /<strong[^>]*>([\s\S]*?)<\/strong>/i.exec(html);

    if (!strong) {
        const lines = htmlToText(html).split("\n").map((l) => l.trim()).filter(Boolean);
        return { role: lines[lines.length - 1] ?? "", meta: lines.slice(0, -1) };
    }

    const role = htmlToText(strong[1]).trim();
    const meta = htmlToText(html.slice(0, strong.index))
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);

    return { role, meta };
}

/* ── Story paragraphs ─────────────────────────────────────────────────────── */

/**
 * Paragraphs of a rich-text field. Plain prose (the i18n fallback strings) is
 * kept as a single paragraph instead of being dropped.
 */
export function parseParagraphs(html: string): string[] {
    const blocks = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
        .map((match) => htmlToText(match[1]).trim())
        .filter(Boolean);

    if (blocks.length) return blocks;

    const text = htmlToText(html).trim();
    return text ? [text] : [];
}

/* ── Timeline (CV) ────────────────────────────────────────────────────────── */

export interface TimelineEntry {
    /** Date or date range, when the source markup provides one. */
    date?: string;
    title: string;
    description?: string;
}

export interface TimelineGroup {
    heading: string;
    entries: TimelineEntry[];
}

function parseTimelineEntry(item: string): TimelineEntry {
    const firstBlock = /<p[^>]*>([\s\S]*?)<\/p>/i.exec(item);
    const inner = firstBlock ? firstBlock[1] : innerOfItem(item);

    const firstStrong = /<strong[^>]*>([\s\S]*?)<\/strong>/i.exec(inner);
    let date: string | undefined;
    let remainder = inner;

    if (firstStrong) {
        const candidate = htmlToText(firstStrong[1]).trim();
        if (/\d/.test(candidate)) {
            date = candidate;
            remainder = inner.replace(firstStrong[0], " ");
        }
    }

    const title = stripEmoji(htmlToText(remainder).split("\n")[0] ?? "")
        .replace(/^[\s|—–\-:•·]+/, "")
        .trim();

    // Nested <li> elements are the entry details — the item itself must never
    // be re-read as its own description.
    const details = extractListItems(innerOfItem(item))
        .map((detail) => htmlToText(detail).trim())
        .filter(Boolean);

    return {
        date,
        title,
        description: details.length ? details.join(" ") : undefined,
    };
}

/**
 * Group separators: an `<hr>` element, a paragraph holding only dashes, or a
 * bare dashed line — the CV field uses all three notations.
 */
const GROUP_SEPARATOR_RE = /<hr\b[^>]*>|<p[^>]*>\s*-{3,}\s*<\/p>|^[ \t]*-{3,}[ \t]*$/gim;

/** A group heading is a bold line at the very start of a group. */
const GROUP_HEADING_RE = /^\s*<(?:p|h[1-6])[^>]*>\s*<strong[^>]*>([\s\S]*?)<\/strong>\s*<\/(?:p|h[1-6])>/i;

/**
 * The CV field is authored as separator-delimited groups, each introduced by a
 * bold heading and followed by a list of dated entries. Plain prose (the i18n
 * fallback) degrades to a single group so the section never disappears.
 */
export function parseTimeline(html: string): TimelineGroup[] {
    const groups: TimelineGroup[] = [];

    for (const chunk of html.split(GROUP_SEPARATOR_RE)) {
        const headingMatch = GROUP_HEADING_RE.exec(chunk);
        const heading = headingMatch ? stripEmoji(htmlToText(headingMatch[1])) : "";
        const body = headingMatch ? chunk.replace(headingMatch[0], "") : chunk;

        const entries = extractListItems(body)
            .map(parseTimelineEntry)
            .filter((entry) => entry.title || entry.description);

        if (heading || entries.length) groups.push({ heading, entries });
    }

    if (groups.length) return groups;

    const text = stripEmoji(htmlToText(html)).trim();
    return text ? [{ heading: "", entries: [{ title: text }] }] : [];
}

/* ── Expertise list ───────────────────────────────────────────────────────── */

export interface ExpertiseItem {
    label: string;
    description: string;
}

/**
 * A list where every item starts with a bold label followed by its text.
 * Plain prose (the i18n fallback) degrades to a single item.
 */
export function parseLabeledList(html: string): ExpertiseItem[] {
    const items = extractListItems(html)
        .map((item) => {
            const firstBlock = /<p[^>]*>([\s\S]*?)<\/p>/i.exec(item);
            const inner = firstBlock ? firstBlock[1] : innerOfItem(item);
            const strong = /<strong[^>]*>([\s\S]*?)<\/strong>/i.exec(inner);

            if (!strong) {
                return { label: stripEmoji(htmlToText(inner)), description: "" };
            }

            const label = stripEmoji(htmlToText(strong[1])).replace(/[:：\s]+$/, "").trim();
            const description = htmlToText(inner.replace(strong[0], " ")).trim();

            return { label, description };
        })
        .filter((entry) => entry.label.length > 0);

    if (items.length) return items;

    const text = stripEmoji(htmlToText(html)).trim();
    return text ? [{ label: text, description: "" }] : [];
}
