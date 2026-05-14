"use client";

import Link from "next/link";
import { Rocket, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

interface ProjectCTAProps {
    locale: string;
}

const labels = {
    en: {
        heading: "Like what you see?",
        sub: "Let's build something great together. Tell me about your project and I'll get back to you within 24 hours.",
        cta: "Start Your Project",
        secondary: "View Services",
    },
    ar: {
        heading: "أعجبك ما رأيت؟",
        sub: "لنبني شيئاً رائعاً معاً. أخبرني عن مشروعك وسأرد عليك خلال 24 ساعة.",
        cta: "ابدأ مشروعك",
        secondary: "الخدمات والأسعار",
    },
    de: {
        heading: "Gefällt Ihnen was Sie sehen?",
        sub: "Lassen Sie uns gemeinsam etwas Großartiges aufbauen. Kontaktieren Sie mich noch heute.",
        cta: "Projekt starten",
        secondary: "Dienstleistungen",
    },
};

export function ProjectCTA({ locale }: ProjectCTAProps) {
    const t = labels[locale as keyof typeof labels] || labels.en;
    const isRtl = locale === "ar";

    return (
        <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="mt-20 mb-8"
        >
            <div
                dir={isRtl ? "rtl" : "ltr"}
                className="relative rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/5 via-card/80 to-secondary/5 backdrop-blur-sm p-10 md:p-16 text-center overflow-hidden shadow-xl shadow-primary/5"
            >
                {/* Background glow blobs */}
                <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-primary/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 right-0 w-72 h-72 rounded-full bg-secondary/10 blur-3xl" />

                {/* Icon */}
                <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 mb-6 mx-auto">
                    <Rocket className="w-8 h-8 text-primary" />
                    <div className="absolute inset-0 rounded-2xl bg-primary/20 blur-xl" />
                </div>

                <h2 className="relative text-3xl md:text-4xl font-black text-foreground mb-4 tracking-tight">
                    {t.heading}
                </h2>
                <p className="relative text-muted-foreground text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
                    {t.sub}
                </p>

                <div className="relative flex flex-wrap items-center justify-center gap-4">
                    <Link
                        href={`/${locale}/#contact`}
                        id="project-cta-contact"
                        className="group inline-flex items-center gap-2 bg-primary text-black font-bold px-8 py-4 rounded-full shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-105 active:scale-95 transition-all duration-300 text-base"
                    >
                        {t.cta}
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                    <Link
                        href={`/${locale}/services`}
                        id="project-cta-services"
                        className="inline-flex items-center gap-2 border border-border hover:border-primary/50 hover:bg-primary/5 text-foreground font-semibold px-8 py-4 rounded-full transition-all duration-300 text-base"
                    >
                        {t.secondary}
                    </Link>
                </div>
            </div>
        </motion.div>
    );
}
