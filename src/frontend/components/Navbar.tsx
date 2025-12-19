"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { ThemeToggle } from "./ThemeToggle";
import { motion } from "framer-motion";

export function Navbar() {
    const t = useTranslations("Navigation");

    const navItems = [
        { label: t("about"), href: "/about" },
        { label: t("skills"), href: "/#skills" },
        { label: t("projects"), href: "/#projects" },
        { label: "Blog", href: "/blog" },
        { label: t("contact"), href: "/#contact" },
    ];

    return (
        <motion.nav
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md"
        >
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                <Link href="/" className="text-xl font-bold font-mono">
                    Zanabili.work
                </Link>

                <div className="flex items-center gap-6">
                    <div className="hidden md:flex gap-6">
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="text-sm font-medium hover:text-primary transition-colors"
                                scroll={true}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>

                    <div className="flex items-center gap-2">
                        <ThemeToggle />
                        <LocaleSwitcher />
                    </div>
                </div>
            </div>
        </motion.nav>
    );
}
