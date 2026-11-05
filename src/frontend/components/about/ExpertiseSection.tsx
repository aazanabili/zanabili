import { Card } from "@/frontend/components/ui/card";
import { SectionHeader } from "@/frontend/components/ui/SectionHeader";
import { Reveal } from "@/frontend/components/motion/Reveal";
import type { ExpertiseItem } from "@/frontend/components/about/content";

interface ExpertiseSectionProps {
    eyebrow: string;
    title: string;
    items: ExpertiseItem[];
}

export function ExpertiseSection({ eyebrow, title, items }: ExpertiseSectionProps) {
    if (items.length === 0) return null;

    return (
        <section className="w-full bg-surface py-20 md:py-28">
            <div className="container mx-auto px-4">
                <Reveal>
                    <SectionHeader eyebrow={eyebrow} title={title} />
                </Reveal>

                <div className="mt-12 grid gap-6 md:grid-cols-3">
                    {items.map((item, index) => (
                        <Reveal key={item.label} delay={(index % 3) * 0.08} className="h-full">
                            <Card className="h-full gap-0 p-8">
                                <p className="text-sm font-semibold text-accent">
                                    {String(index + 1).padStart(2, "0")}
                                </p>
                                <h3 className="mt-4 text-xl font-semibold text-ink">{item.label}</h3>
                                {item.description ? (
                                    <p className="mt-2 text-ink-muted">{item.description}</p>
                                ) : null}
                            </Card>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}
