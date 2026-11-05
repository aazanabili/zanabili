import Image from "next/image";
import { Link } from "@/localization/navigation";
import { ArrowRight } from "lucide-react";
import { plainText, isLocalSrc, projectYear } from "./utils";

interface ProjectCardProps {
    project: any;
    locale: string;
    /** Localized label for the "request a similar project" link. */
    similarLabel: string;
}

/**
 * One project card. The card body is a single link to the case study so that
 * the whole tile is clickable without nesting anchors; repository and live-demo
 * links live on the detail page.
 */
export function ProjectCard({ project, locale, similarLabel }: ProjectCardProps) {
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
    const year = projectYear(project);
    const tags: string[] = Array.isArray(project.tech_stack) ? project.tech_stack : [];

    return (
        <article className="glass group h-full overflow-hidden rounded-[28px] p-3">
            <Link href={`/projects/${slug}`} className="flex h-full flex-col">
                <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] bg-surface">
                    {image ? (
                        <Image
                            src={image}
                            alt={title}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            unoptimized={!isLocalSrc(image)}
                            className="object-cover transition-transform duration-300 group-hover:-translate-y-1"
                        />
                    ) : null}
                </div>

                <div className="mt-5 flex items-baseline justify-between gap-4 px-2">
                    <h2 className="text-2xl font-semibold text-ink transition-colors group-hover:text-accent">
                        {title}
                    </h2>
                    {year ? <span className="shrink-0 text-sm text-ink-muted">{year}</span> : null}
                </div>

                {description ? <p className="mt-2 px-2 text-ink-muted">{description}</p> : null}

                {tags.length > 0 ? (
                    <ul className="mt-4 flex flex-wrap gap-2 px-2 pb-2">
                        {tags.map((tech: string) => (
                            <li
                                key={tech}
                                className="rounded-full border border-line px-3 py-1 text-xs text-ink-muted"
                            >
                                {tech}
                            </li>
                        ))}
                    </ul>
                ) : null}
            </Link>

            <Link
                href="/#contact"
                id={`project-similar-${project._id}`}
                className="mt-4 inline-flex items-center gap-1 px-2 pb-2 text-xs font-medium text-ink-muted transition-colors hover:text-accent"
            >
                {similarLabel}
                <ArrowRight className="size-3 rtl:rotate-180" />
            </Link>
        </article>
    );
}
