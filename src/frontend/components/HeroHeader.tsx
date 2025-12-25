"use client";

import { motion } from "framer-motion";

interface HeroHeaderProps {
    title: string;
    subtitle: string;
}

export function HeroHeader({ title, subtitle }: HeroHeaderProps) {
    const titleWords = title.split(" ");
    const subtitleWords = subtitle.split(" ");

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

    return (
        <div className="relative z-10 space-y-8 flex flex-col items-center select-none">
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

            {/* Decorative Glow */}
            <div className="absolute -inset-x-20 -top-20 -bottom-20 z-0 bg-primary/5 blur-[120px] rounded-full opacity-60 pointer-events-none"></div>
        </div>
    );
}
