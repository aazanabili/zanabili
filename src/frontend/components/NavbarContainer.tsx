import { getSiteConfig } from "@/backend/actions/site-config";
import { Navbar } from "./Navbar";
import { getLocale } from "next-intl/server";

export async function NavbarContainer() {
    const locale = await getLocale();
    const config = await getSiteConfig("global");

    // Fallback logic: Localized -> English -> Default
    const siteTitle = config?.content?.siteTitle?.[locale] ||
        config?.content?.siteTitle?.['en'] ||
        "Zanabili.work";

    return <Navbar siteTitle={siteTitle} />;
}
