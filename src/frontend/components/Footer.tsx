import { Github, Linkedin, Mail, Code } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { getSiteConfig } from "@/backend/actions/site-config";

export async function Footer() {
    const t = await getTranslations('Navigation');
    const tCommon = await getTranslations('Common');
    const socialConfig = await getSiteConfig("social");
    const links = socialConfig?.content || {};

    return (
        <footer className="w-full border-t border-border/40 py-8 md:py-12 bg-background/50 backdrop-blur-sm">
            <div className="container mx-auto flex flex-col items-center justify-between gap-4 md:flex-row px-4">

                {/* Logo & Copyright */}
                <div className="flex items-center gap-2">
                    <Code className="h-6 w-6 text-primary" />
                    <span className="font-bold text-lg">Zanabili</span>
                </div>

                <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <p>
                        &copy; {new Date().getFullYear()} Zanabili.work. All rights reserved.
                    </p>
                    <Link href="/blog" className="hover:text-foreground transition-colors">
                        {t('blog')}
                    </Link>
                </div>

                <div className="flex gap-4">
                    {links.github && (
                        <a href={links.github} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground">
                            <Github className="h-5 w-5" />
                        </a>
                    )}
                    {links.linkedin && (
                        <a href={links.linkedin} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground">
                            <Linkedin className="h-5 w-5" />
                        </a>
                    )}
                    {links.email && (
                        <a href={`mailto:${links.email}`} className="text-muted-foreground hover:text-foreground">
                            <Mail className="h-5 w-5" />
                        </a>
                    )}
                </div>
            </div>
        </footer>
    );
}
