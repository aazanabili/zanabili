"use client";

import { Star, Quote } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import { useInView } from "framer-motion";

interface Testimonial {
    _id: string;
    clientName: { en: string; ar: string; de: string };
    clientTitle: { en: string; ar: string; de: string };
    content: { en: string; ar: string; de: string };
    clientImage?: string;
    rating: number;
    projectName?: string;
}

interface TestimonialsProps {
    testimonials: Testimonial[];
    locale: string;
}

function StarRating({ rating }: { rating: number }) {
    return (
        <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
                <Star
                    key={i}
                    className={`w-4 h-4 ${i <= rating ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground/30"}`}
                />
            ))}
        </div>
    );
}

const headings: Record<string, string> = {
    en: "What Clients Say",
    ar: "ماذا يقول عملائي",
    de: "Was Kunden sagen",
};

export function TestimonialsSection({ testimonials, locale }: TestimonialsProps) {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-80px" });
    const lang = locale as "en" | "ar" | "de";

    if (!testimonials.length) return null;

    return (
        <section
            ref={ref}
            id="testimonials"
            className="w-full py-16 md:py-24 px-4 bg-neutral-100/40 dark:bg-neutral-950/40"
        >
            <div className="container mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-14"
                >
                    <h2 className="text-3xl md:text-4xl font-black tracking-tight text-foreground mb-3">
                        {headings[locale] || headings.en}
                    </h2>
                    <div className="h-1 w-16 rounded-full bg-gradient-to-r from-primary to-cyan-300 mx-auto" />
                </motion.div>

                {/* Cards grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {testimonials.map((t, i) => {
                        const name = t.clientName[lang] || t.clientName.en;
                        const title = t.clientTitle[lang] || t.clientTitle.en;
                        const content = t.content[lang] || t.content.en;
                        const initials = name.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase();

                        return (
                            <motion.div
                                key={t._id}
                                initial={{ opacity: 0, y: 30 }}
                                animate={isInView ? { opacity: 1, y: 0 } : {}}
                                transition={{ delay: i * 0.1, duration: 0.5 }}
                                className="group relative rounded-2xl border border-border/40 bg-card/60 backdrop-blur-md p-6 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-500"
                            >
                                {/* Gradient overlay on hover */}
                                <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                                {/* Quote icon */}
                                <Quote className="w-8 h-8 text-primary/20 mb-4 relative" />

                                {/* Rating */}
                                <div className="mb-3 relative">
                                    <StarRating rating={t.rating} />
                                </div>

                                {/* Content */}
                                <p className="text-muted-foreground leading-relaxed text-sm mb-6 relative">
                                    &ldquo;{content}&rdquo;
                                </p>

                                {/* Project name */}
                                {t.projectName && (
                                    <div className="mb-4 relative">
                                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium">
                                            {t.projectName}
                                        </span>
                                    </div>
                                )}

                                {/* Client info */}
                                <div className="flex items-center gap-3 relative border-t border-border/40 pt-4 mt-auto">
                                    {t.clientImage ? (
                                        <div className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-border shrink-0">
                                            <Image
                                                src={t.clientImage}
                                                alt={name}
                                                width={40}
                                                height={40}
                                                className="object-cover w-full h-full"
                                            />
                                        </div>
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/30 to-cyan-400/30 flex items-center justify-center text-sm font-bold text-primary ring-2 ring-primary/20 shrink-0">
                                            {initials}
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-sm font-semibold text-foreground leading-tight">{name}</p>
                                        {title && <p className="text-xs text-muted-foreground">{title}</p>}
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
