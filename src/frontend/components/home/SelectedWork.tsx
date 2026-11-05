import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/localization/navigation";
import { SectionHeader } from "@/frontend/components/ui/SectionHeader";
import { Reveal } from "@/frontend/components/motion/Reveal";

function plainText(value: unknown, max = 160): string {
    const text = typeof value === "string" ? value : "";
    const stripped = text.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    if (!stripped) return "";
    return stripped.length > max ? `${stripped.slice(0, max).trimEnd()}…` : stripped;
}

function isLocalSrc(src: string): boolean {
    return src.startsWith("/");
}

export async function SelectedWork({ projects, locale }: { projects: any[]; locale: string }) {
    const tHome = await getTranslations("HomePage");
    const featured = (projects || []).slice(0, 3);

    if (!featured.length) return null;

    return (
        <section className="w-full py-20 md:py-28">
            <div className="container mx-auto px-4">
                <Reveal>
                    <SectionHeader eyebrow={tHome("portfolio")} title={tHome("selectedWork")} />
                </Reveal>

                <div className="mt-16 space-y-20 md:space-y-28">
                    {featured.map((project: any, index: number) => {
                        const title =
                            project.title?.[locale] ||
                            project.title?.["en"] ||
                            (typeof project.title === "string" ? project.title : "Project");
                        const description = plainText(
                            project.description?.[locale] ||
                                project.description?.["en"] ||
                                (typeof project.description === "string" ? project.description : "")
                        );
                        const slug = project.slug || project._id;
                        const image: string = typeof project.image === "string" ? project.image : "";
                        const flipped = index % 2 === 1;

                        return (
                            <Reveal key={project._id}>
                                <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
                                    <div className={flipped ? "md:order-2" : undefined}>
                                        <div className="glass overflow-hidden rounded-[28px] p-1.5">
                                        <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] bg-surface">
                                            {image ? (
                                                <Image
                                                    src={image}
                                                    alt={title}
                                                    fill
                                                    sizes="(max-width: 768px) 100vw, 50vw"
                                                    unoptimized={!isLocalSrc(image)}
                                                    className="object-cover"
                                                />
                                            ) : null}
                                        </div>
                                        </div>
                                    </div>

                                    <div className={flipped ? "md:order-1" : undefined}>
                                        <h3 className="text-[clamp(1.75rem,3vw,2.5rem)] font-bold tracking-[-0.02em] leading-[1.15] text-ink">
                                            {title}
                                        </h3>
                                        {description ? (
                                            <p className="mt-3 text-ink-muted">{description}</p>
                                        ) : null}
                                        <Link
                                            href={`/projects/${slug}`}
                                            className="mt-5 inline-flex items-center gap-1 font-medium text-accent transition-colors hover:underline"
                                        >
                                            {tHome("viewProject")}
                                            <ArrowRight className="size-4 rtl:rotate-180" />
                                        </Link>
                                    </div>
                                </div>
                            </Reveal>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
