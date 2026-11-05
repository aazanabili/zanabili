"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";

interface TermsAccordionProps {
    title: string;
    content: string;
    /** Id of the visible section heading this accordion is labelled by. */
    labelId?: string;
}

interface TermsSection {
    id: string;
    heading: string;
    html: string;
}

const HEADING_RE = /<h([1-4])(?:\s[^>]*)?>([\s\S]*?)<\/h\1>/gi;

/** Named entities an admin can type into the terms textarea. */
const NAMED_ENTITIES: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
    hellip: "…",
    mdash: "—",
    ndash: "–",
    lsquo: "‘",
    rsquo: "’",
    ldquo: "“",
    rdquo: "”",
    laquo: "«",
    raquo: "»",
    middot: "·",
    bull: "•",
    copy: "©",
    reg: "®",
    trade: "™",
    euro: "€",
    pound: "£",
    deg: "°",
    plusmn: "±",
    times: "×",
    divide: "÷",
    frac12: "½",
    larr: "←",
    rarr: "→",
    harr: "↔",
    // Latin-1 supplement — common in German/French admin copy.
    agrave: "à",
    aacute: "á",
    acirc: "â",
    atilde: "ã",
    auml: "ä",
    aring: "å",
    aelig: "æ",
    ccedil: "ç",
    egrave: "è",
    eacute: "é",
    ecirc: "ê",
    euml: "ë",
    igrave: "ì",
    iacute: "í",
    icirc: "î",
    iuml: "ï",
    eth: "ð",
    ntilde: "ñ",
    ograve: "ò",
    oacute: "ó",
    ocirc: "ô",
    otilde: "õ",
    ouml: "ö",
    oslash: "ø",
    ugrave: "ù",
    uacute: "ú",
    ucirc: "û",
    uuml: "ü",
    yacute: "ý",
    yuml: "ÿ",
    thorn: "þ",
    szlig: "ß",
    Agrave: "À",
    Aacute: "Á",
    Acirc: "Â",
    Atilde: "Ã",
    Auml: "Ä",
    Aring: "Å",
    AElig: "Æ",
    Ccedil: "Ç",
    Egrave: "È",
    Eacute: "É",
    Ecirc: "Ê",
    Euml: "Ë",
    Igrave: "Ì",
    Iacute: "Í",
    Icirc: "Î",
    Iuml: "Ï",
    Ntilde: "Ñ",
    Ograve: "Ò",
    Oacute: "Ó",
    Ocirc: "Ô",
    Otilde: "Õ",
    Ouml: "Ö",
    Oslash: "Ø",
    Ugrave: "Ù",
    Uacute: "Ú",
    Ucirc: "Û",
    Uuml: "Ü",
    Yacute: "Ý",
};

const ENTITY_RE = /&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi;

/**
 * Decode HTML entities in a single pass so `&amp;lt;` resolves to `&lt;`
 * (not `<`). Unknown entities are left untouched.
 */
function decodeEntities(text: string): string {
    return text.replace(ENTITY_RE, (match, entity: string) => {
        const isHex = entity[1] === "x" || entity[1] === "X";
        const isNumeric = entity[0] === "#";

        if (isNumeric) {
            const code = isHex
                ? parseInt(entity.slice(2), 16)
                : parseInt(entity.slice(1), 10);
            if (!Number.isFinite(code) || code <= 0 || code > 0x10ffff) {
                return match;
            }
            return String.fromCodePoint(code);
        }

        const named = NAMED_ENTITIES[entity.toLowerCase()];
        return named ?? match;
    });
}

function stripTags(html: string): string {
    return html.replace(/<[^>]*>/g, "").trim();
}

/**
 * The admin-managed terms field stores one HTML blob. Split it into
 * accordion sections on its headings; fall back to a single section when the
 * blob has no headings. Pure string work, so server and client agree.
 */
function splitSections(content: string): TermsSection[] {
    const matches = Array.from(content.matchAll(HEADING_RE));
    if (matches.length === 0) {
        return [{ id: "terms-section-0", heading: "", html: content.trim() }];
    }

    const sections: TermsSection[] = [];

    matches.forEach((match, index) => {
        const matchStart = match.index ?? 0;
        const bodyStart = matchStart + match[0].length;
        const nextStart = matches[index + 1]?.index ?? content.length;

        // Content before the first heading belongs to the first section.
        const lead =
            index === 0 ? content.slice(0, matchStart).trim() : "";

        sections.push({
            id: `terms-section-${index}`,
            heading: decodeEntities(stripTags(match[2])),
            html: `${lead}${content.slice(bodyStart, nextStart).trim()}`.trim(),
        });
    });

    return sections;
}

export function TermsAccordion({ title, content, labelId }: TermsAccordionProps) {
    const [open, setOpen] = useState<string | null>(null);

    if (!content) return null;

    const sections = splitSections(content);
    if (sections.length === 0) return null;

    return (
        <div
            className="w-full"
            role="group"
            aria-labelledby={labelId}
        >
            {sections.map((section) => {
                const isOpen = open === section.id;
                const label = section.heading || title;

                return (
                    <div key={section.id} className="border-b border-line py-2">
                        <h3>
                            <button
                                type="button"
                                onClick={() => setOpen(isOpen ? null : section.id)}
                                aria-expanded={isOpen}
                                aria-controls={`${section.id}-panel`}
                                className="flex w-full items-center justify-between gap-4 py-5 text-start text-lg font-medium text-ink hover:no-underline"
                            >
                                <span>{label}</span>
                                {isOpen ? (
                                    <Minus className="size-5 shrink-0 text-ink-muted" aria-hidden="true" />
                                ) : (
                                    <Plus className="size-5 shrink-0 text-ink-muted" aria-hidden="true" />
                                )}
                            </button>
                        </h3>

                        <div
                            id={`${section.id}-panel`}
                            hidden={!isOpen}
                            className="max-w-3xl pb-5 text-ink-muted leading-relaxed"
                        >
                            <div
                                className="about-content"
                                dangerouslySetInnerHTML={{ __html: section.html }}
                            />
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
