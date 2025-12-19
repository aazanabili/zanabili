import { Github, Linkedin, Mail, Code } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";

export function Footer() {
    const t = useTranslations('Navigation');
    const tCommon = useTranslations('Common');

    return (
        <footer className="w-full border-t py-6 md:py-8 bg-background">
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
                    {/* Add Blog link if desired by user logic? 
                        User asked: "change the word 'Blog' in the footer" 
                        Implies they want a link there.
                    */}
                    <Link href="/blog" className="hover:text-foreground transition-colors">
                        {t('blog')}
                    </Link>
                </div>

                <div className="flex gap-4">
                    <a href="https://github.com/zanabili" target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground">
                        <Github className="h-5 w-5" />
                    </a>
                    <a href="https://linkedin.com/in/zanabili" target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground">
                        <Linkedin className="h-5 w-5" />
                    </a>
                    <a href="mailto:info@zanabili.work" className="text-muted-foreground hover:text-foreground">
                        <Mail className="h-5 w-5" />
                    </a>
                </div>
            </div>
        </footer>
    );
}
