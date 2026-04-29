"use client";

import { useState } from "react";
import { Link, usePathname } from "@/localization/navigation";
import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "@/frontend/components/LocaleSwitcher";
import { ThemeToggle } from "@/frontend/components/ThemeToggle";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";

export function Navbar({ siteTitle = "Zanabili.dev" }: { siteTitle?: string }) {
    const t = useTranslations("Navigation");
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);

    const navItems = [
        { label: t("home"), href: "/" },
        { label: t("about"), href: "/about" },
        { label: t("skills"), href: "/#skills" },
        { label: t("services"), href: "/services" },
        { label: t("projects"), href: "/projects" },
        { label: "Blog", href: "/blog" },
    ];

    const isActive = (href: string) => {
        if (href === "/") return pathname === "/";
        if (href.startsWith("/#")) return false; // Anchor links don't mark as active path
        return pathname.startsWith(href);
    };

    return (
        <motion.nav
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            className="fixed top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/80"
        >
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                <Link href="/" className="text-xl font-bold font-mono tracking-tighter hover:text-primary transition-colors duration-300 group">
                    <span className="text-primary group-hover:text-white transition-colors">&lt;</span>
                    {siteTitle}
                    <span className="text-primary group-hover:text-white transition-colors"> /&gt;</span>
                </Link>

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-8">
                    <div className="flex gap-8 text-sm font-medium">
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`transition-colors duration-300 relative group py-2 ${isActive(item.href)
                                    ? "text-primary"
                                    : "text-foreground/70 dark:text-gray-300 hover:text-primary"
                                    }`}
                                scroll={true}
                            >
                                {item.label}
                                {isActive(item.href) ? (
                                    <motion.div
                                        layoutId="activeTab"
                                        className="absolute -bottom-0.5 left-0 right-0 h-0.5 bg-primary shadow-[0_0_10px_rgba(0,242,234,0.8)]"
                                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                                    />
                                ) : (
                                    <span className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-primary/40 transition-all group-hover:w-full"></span>
                                )}
                            </Link>
                        ))}
                    </div>


                    <div className="flex items-center gap-4">
                        <ThemeToggle />
                        <LocaleSwitcher />
                        <Link
                            href="/#contact"
                            className="bg-primary text-black px-5 py-2 rounded-full font-bold hover:bg-white transition-all duration-300 transform hover:scale-105 shadow-[0_0_15px_rgba(0,242,234,0.5)] hover:shadow-[0_0_25px_rgba(0,242,234,0.8)]"
                        >
                            {t("contact")}
                        </Link>
                    </div>
                </div>

                {/* Mobile Menu Toggle */}
                <div className="flex md:hidden items-center gap-4">
                    <ThemeToggle />
                    <LocaleSwitcher />
                    <button
                        className="text-foreground dark:text-white hover:text-primary transition-colors focus:outline-none"
                        onClick={() => setIsOpen(!isOpen)}
                        aria-label="Toggle menu"
                    >
                        {isOpen ? <X className="h-8 w-8" /> : <Menu className="h-8 w-8" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden border-b border-border/40 bg-background/95 backdrop-blur-xl absolute w-full"
                    >
                        <div className="container flex flex-col gap-4 p-6">
                            {navItems.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`text-lg font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-between ${isActive(item.href)
                                        ? "text-primary bg-primary/10 border-l-4 border-primary shadow-[inset_4px_0_10px_-5px_var(--primary)]"
                                        : "text-foreground/80 dark:text-gray-300 hover:bg-white/5 hover:text-primary"
                                        }`}
                                    onClick={() => setIsOpen(false)}
                                >
                                    {item.label}
                                    {isActive(item.href) && (
                                        <motion.div
                                            layoutId="activeCircle"
                                            className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(0,242,234,1)]"
                                        />
                                    )}
                                </Link>
                            ))}
                            <Link
                                href="/#contact"
                                className="mt-4 text-center bg-primary text-black px-5 py-3 rounded-full font-bold hover:bg-white transition-all"
                                onClick={() => setIsOpen(false)}
                            >
                                {t("contact")}
                            </Link>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.nav>
    );
}
