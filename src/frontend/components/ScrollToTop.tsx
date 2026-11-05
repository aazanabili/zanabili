"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { useTranslations } from "next-intl";
import "@/frontend/components/motion/reveal.css";

export function ScrollToTop() {
    const t = useTranslations("Common");
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const toggleVisibility = () => {
            if (window.scrollY > 300) {
                setIsVisible(true);
            } else {
                setIsVisible(false);
            }
        };

        window.addEventListener("scroll", toggleVisibility);
        return () => window.removeEventListener("scroll", toggleVisibility);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.button
                    type="button"
                    data-reveal=""
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    onClick={scrollToTop}
                    aria-label={t("scrollToTop")}
                    title={t("scrollToTop")}
                    className="fixed bottom-6 end-6 z-50 inline-flex size-11 items-center justify-center rounded-full bg-ink text-bg shadow-lift transition-colors duration-200 hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 dark:border dark:border-line dark:bg-surface dark:text-ink dark:hover:bg-surface/70"
                >
                    <ArrowUp className="size-5" aria-hidden="true" />
                </motion.button>
            )}
        </AnimatePresence>
    );
}
