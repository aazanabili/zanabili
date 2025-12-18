import { Github, Linkedin, Mail } from "lucide-react";

export function Footer() {
    return (
        <footer className="w-full border-t py-6 md:py-8 bg-background">
            <div className="container mx-auto flex flex-col items-center justify-between gap-4 md:flex-row px-4">
                <p className="text-center text-sm text-muted-foreground md:text-left">
                    &copy; {new Date().getFullYear()} Zanabili.work. All rights reserved.
                </p>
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
