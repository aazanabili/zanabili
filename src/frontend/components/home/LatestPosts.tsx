import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/localization/navigation";
import { SectionHeader } from "@/frontend/components/ui/SectionHeader";
import { Reveal } from "@/frontend/components/motion/Reveal";

function isLocalSrc(src: string): boolean {
    return src.startsWith("/");
}

export async function LatestPosts({ posts, locale }: { posts: any[]; locale: string }) {
    const tHome = await getTranslations("HomePage");
    const items = (posts || []).slice(0, 3);

    if (!items.length) return null;

    return (
        <section className="w-full py-20 md:py-28">
            <div className="container mx-auto px-4">
                <Reveal>
                    <SectionHeader eyebrow={tHome("writing")} title={tHome("latestPosts")} />
                </Reveal>

                <div className="mt-12 grid gap-8 md:grid-cols-3">
                    {items.map((post: any, index: number) => {
                        const title = post.title?.[locale] || post.title?.["en"] || "";
                        const coverImage: string = typeof post.coverImage === "string" ? post.coverImage : "";
                        const date = post.createdAt
                            ? new Date(post.createdAt).toLocaleDateString(locale)
                            : "";

                        return (
                            <Reveal key={post._id} delay={index * 0.08} className="h-full">
                                <article className="glass h-full overflow-hidden rounded-[28px]">
                                    <Link href={`/blog/${post.slug}`} className="group block">
                                        <div className="relative aspect-[16/10] overflow-hidden bg-surface">
                                            {coverImage ? (
                                                <Image
                                                    src={coverImage}
                                                    alt={title}
                                                    fill
                                                    sizes="(max-width: 768px) 100vw, 33vw"
                                                    unoptimized={!isLocalSrc(coverImage)}
                                                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                                />
                                            ) : null}
                                        </div>
                                        <div className="p-6">
                                        {date ? <p className="text-xs text-ink-muted">{date}</p> : null}
                                        <h3 className="mt-2 text-lg font-semibold text-ink transition-colors group-hover:text-accent">
                                            {title}
                                        </h3>
                                        </div>
                                    </Link>
                                </article>
                            </Reveal>
                        );
                    })}
                </div>

                <p className="mt-12">
                    <Link href="/blog" className="text-sm font-medium text-accent transition-colors hover:underline">
                        {tHome("allPosts")}
                    </Link>
                </p>
            </div>
        </section>
    );
}
