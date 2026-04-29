import { Github, Linkedin, Mail, Code, MessageCircle } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import Link from "next/link";
import { getSiteConfig } from "@/backend/actions/site-config";

export async function Footer() {
    const locale = await getLocale();
    const t = await getTranslations('Navigation');
    const tCommon = await getTranslations('Common');
    const socialConfig  = await getSiteConfig("social");
    const globalConfig  = await getSiteConfig("global");

    const links    = socialConfig?.content || {};
    const siteTitle = globalConfig?.content?.siteTitle?.[locale] ||
        globalConfig?.content?.siteTitle?.['en'] ||
        "Zanabili.dev";
    const waRaw = (links.whatsapp || "").replace(/\D/g, "");
    const waUrl = waRaw ? `https://wa.me/${waRaw}` : null;

    return (
        <footer className="w-full border-t border-border/40 py-8 md:py-12 bg-background/80 backdrop-blur-md">
            <div className="container mx-auto flex flex-col items-center justify-between gap-4 md:flex-row px-4">

                {/* Logo & Copyright */}
                <div className="flex items-center gap-2">
                    <Code className="h-6 w-6 text-primary" />
                    <span className="font-bold text-lg text-foreground">{siteTitle}</span>
                </div>

                <div className="flex items-center gap-6 text-sm text-foreground/70">
                    <p>
                        &copy; {new Date().getFullYear()} {siteTitle}. All rights reserved.
                    </p>
                    <Link href="/blog" className="hover:text-primary transition-colors">
                        {t('blog')}
                    </Link>

                </div>

                <div className="flex gap-4 text-foreground/70">
                    {links.github && (
                        <a href={links.github} target="_blank" rel="noreferrer" className="hover:text-primary transition-colors" aria-label="GitHub">
                            <Github className="h-5 w-5" />
                        </a>
                    )}
                    {links.linkedin && (
                        <a href={links.linkedin} target="_blank" rel="noreferrer" className="hover:text-primary transition-colors" aria-label="LinkedIn">
                            <Linkedin className="h-5 w-5" />
                        </a>
                    )}
                    {links.email && (
                        <a href={`mailto:${links.email}`} className="hover:text-primary transition-colors" aria-label="Email">
                            <Mail className="h-5 w-5" />
                        </a>
                    )}
                    {waUrl && (
                        <a href={waUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#25D366] transition-colors" aria-label="WhatsApp">
                            <MessageCircle className="h-5 w-5" />
                        </a>
                    )}
                </div>
            </div>
        </footer>
    );
}
