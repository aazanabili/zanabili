"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

interface StatItem {
    value: number;
    suffix?: string;
    label: string;
}

interface SocialProofProps {
    stats: StatItem[];
}

function AnimatedCounter({ value, suffix = "+" }: { value: number; suffix?: string }) {
    const [count, setCount] = useState(0);
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true });

    useEffect(() => {
        if (!inView) return;
        const duration = 1800;
        const steps = 60;
        const increment = value / steps;
        let current = 0;
        const timer = setInterval(() => {
            current += increment;
            if (current >= value) {
                setCount(value);
                clearInterval(timer);
            } else {
                setCount(Math.floor(current));
            }
        }, duration / steps);
        return () => clearInterval(timer);
    }, [inView, value]);

    return (
        <span ref={ref} className="tabular-nums">
            {count}{suffix}
        </span>
    );
}

export function SocialProof({ stats }: SocialProofProps) {
    const containerRef = useRef(null);
    const isInView = useInView(containerRef, { once: true, margin: "-100px" });

    return (
        <section
            ref={containerRef}
            className="w-full py-16 md:py-20 px-4 border-y border-border/30"
        >
            <div className="container mx-auto">
                <div className="flex flex-col sm:flex-row items-center justify-center gap-12 md:gap-20">
                    {stats.map((stat, i) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 30 }}
                            animate={isInView ? { opacity: 1, y: 0 } : {}}
                            transition={{ delay: i * 0.15, duration: 0.6, ease: "easeOut" }}
                            className="flex flex-col items-center text-center group"
                        >
                            {/* Glow ring */}
                            <div className="relative mb-4">
                                <div className="absolute inset-0 rounded-full bg-primary/20 blur-2xl scale-150 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                <span className="relative text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-primary to-cyan-300">
                                    <AnimatedCounter value={stat.value} suffix={stat.suffix ?? "+"} />
                                </span>
                            </div>
                            <p className="text-muted-foreground font-medium text-sm md:text-base tracking-wide uppercase">
                                {stat.label}
                            </p>
                            {/* Underline accent */}
                            <div className="mt-3 h-0.5 w-8 rounded-full bg-gradient-to-r from-primary to-cyan-300 opacity-50 group-hover:w-16 group-hover:opacity-100 transition-all duration-500" />
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
