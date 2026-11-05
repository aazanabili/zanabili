"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";

interface TermsAccordionProps {
    title: string;
    content: string;
}

interface TermsSection {
    id: string;
    heading: string;
    html: string;
}

const HEADING_RE = /<h([1-4])(?:\s[^>]*)?>([\s\S]*?)<\/h\1>/gi;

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
            heading: stripTags(match[2]),
            html: `${lead}${content.slice(bodyStart, nextStart).trim()}`.trim(),
        });
    });

    return sections;
}

export function TermsAccordion({ title, content }: TermsAccordionProps) {
    const [open, setOpen] = useState<string | null>(null);

    if (!content) return null;

    const sections = splitSections(content);
    if (sections.length === 0) return null;

    return (
        <div className="w-full">
            <h2 className="sr-only">{title}</h2>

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
