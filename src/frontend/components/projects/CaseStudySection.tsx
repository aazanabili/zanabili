import type { ReactNode } from "react";

/**
 * Small section heading for the case-study narrative.
 * Mirrors the SectionHeader vocabulary (semibold, tight tracking, ink color)
 * but at a scale that suits a narrative column rather than a page hero.
 */
export function CaseStudySection({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section>
            <h2 className="text-[clamp(1.5rem,2.6vw,2.25rem)] font-bold tracking-[-0.02em] leading-[1.15] text-ink">
                {title}
            </h2>
            <div className="mt-5 text-[1.125rem] leading-[1.8] text-ink-muted">{children}</div>
        </section>
    );
}
