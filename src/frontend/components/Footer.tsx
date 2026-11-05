import { getTranslations, getLocale } from "next-intl/server";
import { Link } from "@/localization/navigation";
import { LocaleSwitcher } from "@/frontend/components/LocaleSwitcher";
import { getSiteConfig } from "@/backend/actions/site-config";

export async function Footer() {
    const locale = await getLocale();
    const tNav = await getTranslations("Navigation");
    const tServices = await getTranslations("Services");
    const tFooter = await getTranslations("Footer");
    const socialConfig = await getSiteConfig("social");
    const globalConfig = await getSiteConfig("global");

    const links = socialConfig?.content || {};
    const siteTitle = globalConfig?.content?.siteTitle?.[locale] ||
        globalConfig?.content?.siteTitle?.['en'] ||
        "Zanabili.dev";
    const waRaw = (links.whatsapp || "").replace(/\D/g, "");
    const waUrl = waRaw ? `https://wa.me/${waRaw}` : null;

    const linkClass = "text-sm text-ink-muted transition-colors hover:text-ink";

    return (
        <footer className="glass w-full rounded-none border-x-0 border-b-0">
            <div className="container mx-auto ps-4 pe-4 py-12 md:py-16">
                <div className="grid grid-cols-2 gap-8 md:grid-cols-4 md:gap-10">
                    {/* Brand */}
                    <div className="col-span-2 md:col-span-1">
                        <Link href="/" className="text-xl leading-none">
                            <span className="font-extrabold tracking-tight text-ink">Zanabili</span>
                            <span className="font-medium text-ink-muted">.dev</span>
                        </Link>
                        <p className="mt-4 max-w-xs text-sm text-ink-muted">{tFooter("tagline")}</p>
                    </div>

                    {/* Navigation */}
                    <nav aria-label={tFooter("navigation")}>
                        <h2 className="text-sm font-semibold text-ink">{tFooter("navigation")}</h2>
                        <ul className="mt-4 flex flex-col gap-3">
                            <li>
                                <Link href="/" className={linkClass}>{tNav("home")}</Link>
                            </li>
                            <li>
                                <Link href="/about" className={linkClass}>{tNav("about")}</Link>
                            </li>
                            <li>
                                <Link href="/projects" className={linkClass}>{tNav("projects")}</Link>
                            </li>
                            <li>
                                <Link href="/blog" className={linkClass}>{tNav("blog")}</Link>
                            </li>
                        </ul>
                    </nav>

                    {/* Services */}
                    <nav aria-label={tNav("services")}>
                        <h2 className="text-sm font-semibold text-ink">{tNav("services")}</h2>
                        <ul className="mt-4 flex flex-col gap-3">
                            <li>
                                <Link href="/services" className={linkClass}>{tServices("webDev")}</Link>
                            </li>
                            <li>
                                <Link href="/services" className={linkClass}>{tServices("apiDesign")}</Link>
                            </li>
                            <li>
                                <Link href="/services" className={linkClass}>{tServices("techConsulting")}</Link>
                            </li>
                        </ul>
                    </nav>

                    {/* Connect */}
                    <nav aria-label={tFooter("connect")}>
                        <h2 className="text-sm font-semibold text-ink">{tFooter("connect")}</h2>
                        <ul className="mt-4 flex flex-col gap-3">
                            {links.github && (
                                <li>
                                    <a href={links.github} target="_blank" rel="noreferrer" className={linkClass}>GitHub</a>
                                </li>
                            )}
                            {links.linkedin && (
                                <li>
                                    <a href={links.linkedin} target="_blank" rel="noreferrer" className={linkClass}>LinkedIn</a>
                                </li>
                            )}
                            {links.email && (
                                <li>
                                    <a href={`mailto:${links.email}`} className={linkClass}>{tFooter("email")}</a>
                                </li>
                            )}
                            {waUrl && (
                                <li>
                                    <a href={waUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>WhatsApp</a>
                                </li>
                            )}
                        </ul>
                    </nav>
                </div>

                {/* Bottom row */}
                <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 md:mt-12">
                    <p className="text-xs text-ink-muted">
                        &copy; {new Date().getFullYear()} {siteTitle}. {tFooter("rightsReserved")}
                    </p>
                    <div className="flex items-center gap-4">
                        <LocaleSwitcher />
                        <Link href="/privacy" className="text-xs text-ink-muted transition-colors hover:text-ink">
                            {tFooter("privacy")}
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
