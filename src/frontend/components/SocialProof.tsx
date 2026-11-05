import { Reveal } from "@/frontend/components/motion/Reveal";

interface StatItem {
    value: number;
    suffix?: string;
    label: string;
}

interface SocialProofProps {
    stats: StatItem[];
}

export function SocialProof({ stats }: SocialProofProps) {
    if (!stats.length) return null;

    return (
        <section className="w-full border-y border-line py-14 md:py-20">
            <div className="container mx-auto px-4">
                <Reveal>
                    <div className="glass grid grid-cols-2 divide-x divide-line rounded-[28px]">
                        {stats.map((stat) => (
                            <div key={stat.label} className="px-4 py-8 text-center sm:px-8 sm:py-10">
                                <p className="text-[clamp(2.5rem,6vw,4.5rem)] font-bold leading-none text-ink tabular-nums">
                                    {stat.value}
                                    {stat.suffix ?? "+"}
                                </p>
                                <p className="mt-1 text-sm text-ink-muted">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </Reveal>
            </div>
        </section>
    );
}
