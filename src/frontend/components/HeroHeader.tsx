"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { useLocale } from "next-intl";

interface HeroHeaderProps {
    title: string;
    subtitle: string;
    availabilityStatus?: "available" | "busy" | "limited";
    whatsappUrl?: string | null;
}

const availabilityConfig = {
    available: {
        dot: "bg-green-400",
        badge: "bg-green-500/10 border-green-500/30 text-green-400",
        label: { en: "Available for new projects", ar: "متاح لمشاريع جديدة", de: "Verfügbar für neue Projekte" },
    },
    limited: {
        dot: "bg-yellow-400",
        badge: "bg-yellow-500/10 border-yellow-500/30 text-yellow-400",
        label: { en: "Limited availability", ar: "توفر محدود", de: "Begrenzte Verfügbarkeit" },
    },
    busy: {
        dot: "bg-red-400",
        badge: "bg-red-500/10 border-red-500/30 text-red-400",
        label: { en: "Currently busy", ar: "مشغول حالياً", de: "Derzeit beschäftigt" },
    },
};

export function HeroHeader({ title, subtitle, availabilityStatus = "available", whatsappUrl }: HeroHeaderProps) {
    const locale = useLocale() as "en" | "ar" | "de";
    const titleWords = title.split(" ");
    const subtitleWords = subtitle.split(" ");

    const config = availabilityConfig[availabilityStatus];

    const container = {
        hidden: { opacity: 0 },
        visible: (i = 1) => ({
            opacity: 1,
            transition: { staggerChildren: 0.12, delayChildren: 0.04 * i },
        }),
    };

    const child = {
        visible: {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            transition: {
                type: "spring" as const,
                damping: 12,
                stiffness: 100,
            },
        },
        hidden: {
            opacity: 0,
            y: 20,
            filter: "blur(10px)",
        },
    };

    const ctaFadeIn = {
        hidden: { opacity: 0, y: 30 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { type: "spring" as const, damping: 18, stiffness: 80, delay: 1.0 },
        },
    };

    const viewProjectsLabel = { en: "View My Work", ar: "شاهد أعمالي", de: "Meine Arbeiten" };
    const contactLabel = { en: "Let's Talk", ar: "تواصل معي", de: "Kontakt" };

    return (
        <div className="relative z-10 space-y-8 flex flex-col items-center select-none">
            {/* Availability Badge */}
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-sm font-semibold ${config.badge}`}
            >
                <span className={`w-2 h-2 rounded-full animate-pulse ${config.dot}`} />
                {config.label[locale]}
            </motion.div>

            {/* Main Title */}
            <motion.h1
                variants={container}
                initial="hidden"
                animate="visible"
                className="text-5xl md:text-7xl lg:text-8xl font-black leading-[0.9] tracking-tighter flex flex-wrap justify-center gap-x-4 md:gap-x-6"
            >
                {titleWords.map((word, index) => (
                    <motion.span
                        key={index}
                        variants={child}
                        whileHover={{
                            scale: 1.1,
                            zIndex: 20,
                            color: "var(--primary)",
                            textShadow: "0 0 40px rgba(0,242,234,0.5)"
                        }}
                        className="inline-block cursor-default text-transparent bg-clip-text bg-gradient-to-b from-foreground to-foreground/50 transition-colors duration-300"
                    >
                        {word}
                    </motion.span>
                ))}
            </motion.h1>

            {/* Subtitle / Description */}
            <motion.div
                variants={container}
                initial="hidden"
                animate="visible"
                custom={5}
                className="flex flex-wrap justify-center gap-x-2 md:gap-x-3 max-w-4xl"
            >
                {subtitleWords.map((word, index) => (
                    <motion.span
                        key={index}
                        variants={child}
                        whileHover={{
                            y: -5,
                            color: "var(--foreground)"
                        }}
                        className="text-xl md:text-3xl font-bold text-primary/80 lg:text-4xl leading-tight transition-colors duration-300"
                    >
                        {word}
                    </motion.span>
                ))}
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
                variants={ctaFadeIn}
                initial="hidden"
                animate="visible"
                className="flex flex-wrap items-center justify-center gap-4 pt-2"
            >
                <Link
                    href={`/${locale}/projects`}
                    id="hero-cta-projects"
                    className="group inline-flex items-center gap-2 bg-primary text-black font-bold px-7 py-3.5 rounded-full shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-105 active:scale-95 transition-all duration-300"
                >
                    {viewProjectsLabel[locale]}
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                    href={whatsappUrl || `/${locale}/#contact`}
                    target={whatsappUrl ? "_blank" : undefined}
                    rel={whatsappUrl ? "noopener noreferrer" : undefined}
                    id="hero-cta-contact"
                    className="inline-flex items-center gap-2 bg-white/5 border border-border hover:border-primary/50 hover:bg-primary/5 text-foreground font-bold px-7 py-3.5 rounded-full backdrop-blur-sm hover:scale-105 active:scale-95 transition-all duration-300"
                >
                    <MessageCircle className="w-4 h-4" />
                    {contactLabel[locale]}
                </Link>
            </motion.div>

            {/* Decorative Glow */}
            <div className="absolute -inset-x-20 -top-20 -bottom-20 z-0 bg-primary/5 blur-[120px] rounded-full opacity-60 pointer-events-none"></div>
        </div>
    );
}
