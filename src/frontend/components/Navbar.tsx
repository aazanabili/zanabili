"use client";

import { useState } from "react";
import { Link, usePathname } from "@/localization/navigation";
import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "@/frontend/components/LocaleSwitcher";
import { ThemeToggle } from "@/frontend/components/ThemeToggle";
import { Button } from "@/frontend/components/ui/button";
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
        { label: t("blog"), href: "/blog" },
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
            className="sticky top-0 z-50 w-full border-b border-line bg-white/75 backdrop-blur-xl dark:bg-bg/75"
        >
            <div className="container mx-auto flex h-16 items-center justify-between gap-4 ps-4 pe-4">
                <Link href="/" title={siteTitle} className="text-xl leading-none">
                    <span className="font-extrabold tracking-tight text-ink">Zanabili</span>
                    <span className="font-medium text-ink-muted">.dev</span>
                </Link>

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-8">
                    <nav className="flex items-center gap-8">
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                scroll={true}
                                aria-current={isActive(item.href) ? "page" : undefined}
                                className={`text-[0.9375rem] transition-colors ${isActive(item.href)
                                    ? "font-semibold text-ink"
                                    : "font-medium text-ink-muted hover:text-ink"
                                    }`}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="flex items-center gap-3">
                        <ThemeToggle />
                        <LocaleSwitcher />
                        <Button asChild className="h-9 px-5 text-sm">
                            <Link href="/#contact">{t("contact")}</Link>
                        </Button>
                    </div>
                </div>

                {/* Mobile controls */}
                <div className="flex md:hidden items-center gap-2">
                    <ThemeToggle />
                    <LocaleSwitcher />
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setIsOpen(!isOpen)}
                        aria-label="Toggle menu"
                        aria-expanded={isOpen}
                    >
                        {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                    </Button>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="absolute w-full border-b border-line bg-white backdrop-blur-xl dark:bg-bg md:hidden"
                    >
                        <div className="container mx-auto flex flex-col gap-2 ps-4 pe-4 pb-8 pt-2">
                            {navItems.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    aria-current={isActive(item.href) ? "page" : undefined}
                                    className={`rounded-full px-4 py-3 text-2xl transition-colors ${isActive(item.href)
                                        ? "font-semibold text-ink"
                                        : "font-medium text-ink-muted hover:text-ink"
                                        }`}
                                    onClick={() => setIsOpen(false)}
                                >
                                    {item.label}
                                </Link>
                            ))}
                            <Button asChild className="mt-4 h-11 w-full text-base">
                                <Link href="/#contact" onClick={() => setIsOpen(false)}>
                                    {t("contact")}
                                </Link>
                            </Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.nav>
    );
}
