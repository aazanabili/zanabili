import { getTranslations } from "next-intl/server";
import { SectionHeader } from "@/frontend/components/ui/SectionHeader";
import { Reveal } from "@/frontend/components/motion/Reveal";

export async function SkillsStrip({ skills, locale }: { skills: any[]; locale: string }) {
    const tHome = await getTranslations("HomePage");
    const tNav = await getTranslations("Navigation");

    if (!skills || !skills.length) return null;

    // Localized name: localized object -> english -> legacy string
    const names = skills.map((skill: any) =>
        skill.name?.[locale] || skill.name?.["en"] || (typeof skill.name === "string" ? skill.name : "Skill")
    );

    return (
        <section id="skills" className="w-full border-y border-line py-16 md:py-20">
            <div className="container mx-auto px-4">
                <Reveal>
                    <SectionHeader eyebrow={tHome("toolkit")} title={tNav("skills")} align="center" />
                </Reveal>

                <Reveal delay={0.1}>
                    <ul className="mt-12 flex flex-wrap justify-center gap-3">
                        {names.map((name: string, index: number) => (
                            <li
                                key={`${name}-${index}`}
                                className="glass rounded-full px-4 py-2 text-sm font-medium text-ink transition-colors hover:text-accent"
                            >
                                {name}
                            </li>
                        ))}
                    </ul>
                </Reveal>
            </div>
        </section>
    );
}
