import { SectionHeader } from "@/frontend/components/ui/SectionHeader";
import { Reveal } from "@/frontend/components/motion/Reveal";
import type { TimelineGroup } from "@/frontend/components/about/content";

interface TimelineSectionProps {
    eyebrow: string;
    title: string;
    groups: TimelineGroup[];
}

export function TimelineSection({ eyebrow, title, groups }: TimelineSectionProps) {
    if (groups.length === 0) return null;

    return (
        <section className="w-full py-20 md:py-28">
            <div className="container mx-auto px-4">
                <Reveal>
                    <SectionHeader eyebrow={eyebrow} title={title} />
                </Reveal>

                <div className="mt-14 space-y-14 md:space-y-16">
                    {groups.map((group, groupIndex) => (
                        <Reveal key={group.heading || `group-${groupIndex}`} delay={groupIndex * 0.05}>
                            {group.heading ? (
                                <h3 className="text-sm font-semibold uppercase tracking-[0.08em] text-ink-muted">
                                    {group.heading}
                                </h3>
                            ) : null}

                            <ol className="mt-6 space-y-8 border-s border-line ps-8">
                                {group.entries.map((entry, entryIndex) => (
                                    <li key={`${entry.title}-${entryIndex}`} className="relative">
                                        <span
                                            aria-hidden="true"
                                            className="absolute -start-[1.375rem] top-2 size-3 rounded-full bg-accent"
                                        />

                                        {entry.date ? (
                                            <p className="text-sm font-semibold text-accent">{entry.date}</p>
                                        ) : null}

                                        <h4 className="mt-1 text-xl font-semibold text-ink">{entry.title}</h4>

                                        {entry.description ? (
                                            <p className="mt-1 text-ink-muted">{entry.description}</p>
                                        ) : null}
                                    </li>
                                ))}
                            </ol>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}
