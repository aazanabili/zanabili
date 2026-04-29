"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface TermsAccordionProps {
    title: string;
    content: string;
}

export function TermsAccordion({ title, content }: TermsAccordionProps) {
    const [open, setOpen] = useState(false);

    if (!content) return null;

    return (
        <div className="rounded-2xl border border-border/40 bg-card/50 backdrop-blur-md overflow-hidden">
            <button
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between gap-4 px-8 py-6 text-left hover:bg-white/5 transition-colors"
            >
                <span className="text-xl font-bold text-foreground">{title}</span>
                {open ? (
                    <ChevronUp className="h-5 w-5 text-primary shrink-0" />
                ) : (
                    <ChevronDown className="h-5 w-5 text-muted-foreground shrink-0" />
                )}
            </button>

            {open && (
                <div className="px-8 pb-8 border-t border-border/30">
                    <div
                        className="about-content mt-6"
                        dangerouslySetInnerHTML={{ __html: content }}
                    />
                </div>
            )}
        </div>
    );
}
