import { SectionHeader } from "@/frontend/components/ui/SectionHeader";
import { Reveal } from "@/frontend/components/motion/Reveal";

interface StorySectionProps {
    eyebrow: string;
    title: string;
    paragraphs: string[];
}

export function StorySection({ eyebrow, title, paragraphs }: StorySectionProps) {
    if (paragraphs.length === 0) return null;

    return (
        <section className="w-full bg-surface py-20 md:py-28">
            <div className="container mx-auto px-4">
                <Reveal>
                    <SectionHeader eyebrow={eyebrow} title={title} align="center" />
                </Reveal>

                <div className="mx-auto mt-10 max-w-[42rem]">
                    {paragraphs.map((paragraph, index) => (
                        <p
                            key={paragraph.slice(0, 40)}
                            className={
                                index === 0
                                    ? "text-[1.125rem] leading-[1.8] text-ink"
                                    : "mt-6 text-[1.125rem] leading-[1.8] text-ink-muted"
                            }
                        >
                            {paragraph}
                        </p>
                    ))}
                </div>
            </div>
        </section>
    );
}
