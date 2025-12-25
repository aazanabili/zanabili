"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";
import { cn } from "@/frontend/lib/utils";

interface SectionWrapperProps {
    title: string;
    icon?: ReactNode;
    children: ReactNode;
    className?: string;
    delay?: number;
    color?: "blue" | "purple" | "green" | "emerald";
    id?: string;
}

export function SectionWrapper({
    title,
    icon,
    children,
    className,
    delay = 0,
    color = "blue",
    id
}: SectionWrapperProps) {

    const colorMap = {
        blue: {
            bg: "bg-blue-500/10",
            text: "text-blue-600 dark:text-blue-400",
            gradient: "from-transparent via-blue-500 to-transparent",
            glow: "from-blue-500/10 to-indigo-500/10"
        },
        purple: {
            bg: "bg-purple-500/10",
            text: "text-purple-600 dark:text-purple-400",
            gradient: "from-transparent via-purple-500 to-transparent",
            glow: "from-purple-500/10 to-pink-500/10"
        },
        green: {
            bg: "bg-green-500/10",
            text: "text-green-600 dark:text-green-400",
            gradient: "from-transparent via-green-500 to-transparent",
            glow: "from-green-500/10 to-teal-500/10"
        },
        emerald: {
            bg: "bg-emerald-500/10",
            text: "text-emerald-600 dark:text-emerald-400",
            gradient: "from-transparent via-emerald-500 to-transparent",
            glow: "from-emerald-500/10 to-cyan-500/10"
        }
    };

    const theme = colorMap[color];

    return (
        <motion.div
            id={id}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, delay: delay * 0.1 }}
            className={cn("w-full py-12 md:py-16 relative", className)}
        >
            {/* Header */}
            <div className="flex flex-col items-center mb-12 text-center relative z-10">
                {icon && (
                    <motion.div
                        initial={{ scale: 0 }}
                        whileInView={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 260, damping: 20, delay: delay * 0.1 + 0.2 }}
                        className={cn("p-4 rounded-2xl mb-6 backdrop-blur-sm border border-white/10 shadow-lg", theme.bg, theme.text)}
                    >
                        {icon}
                    </motion.div>
                )}
                <h2 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-foreground to-muted-foreground">
                    {title}
                </h2>
                <div className={cn("h-1.5 w-24 rounded-full opacity-60", "bg-gradient-to-r", theme.gradient)}></div>
            </div>

            {/* Content Container */}
            <div className="relative max-w-5xl mx-auto px-4">
                {/* Background Glow */}
                <div className={cn("absolute -inset-8 rounded-[3rem] blur-3xl opacity-30 select-none pointer-events-none", "bg-gradient-to-br", theme.glow)}></div>

                {/* Main Card */}
                <div className="relative bg-card/40 backdrop-blur-xl border border-white/10 dark:border-white/5 rounded-[2rem] p-8 md:p-12 shadow-2xl">
                    {children}
                </div>
            </div>
        </motion.div>
    );
}
