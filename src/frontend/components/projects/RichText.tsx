import { sanitize } from "@/frontend/lib/sanitize";

/**
 * Renders the project's rich-text body with the Apple-like token palette.
 * The HTML is always passed through the shared sanitizer first — unsanitized
 * markup never reaches the DOM.
 *
 * Typography is expressed with arbitrary variants so every color resolves to a
 * design token (`ink`, `ink-muted`, `accent`, `line`) in both themes.
 */
const RICH_TEXT_CLASSES = [
    "[&_p]:mt-4 [&_p]:text-[1.125rem] [&_p]:leading-[1.8] [&_p]:text-ink-muted",
    "[&_p:first-child]:mt-0",
    "[&_h1]:mt-8 [&_h1]:text-2xl [&_h1]:font-semibold [&_h1]:text-ink",
    "[&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-ink",
    "[&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-ink",
    "[&_h4]:mt-6 [&_h4]:text-lg [&_h4]:font-semibold [&_h4]:text-ink",
    "[&_ul]:my-4 [&_ul]:list-disc [&_ul]:ps-6 [&_li]:my-1 [&_li]:text-[1.125rem] [&_li]:leading-[1.8] [&_li]:text-ink-muted",
    "[&_ol]:my-4 [&_ol]:list-decimal [&_ol]:ps-6 [&_li]:my-1 [&_li]:text-[1.125rem] [&_li]:leading-[1.8] [&_li]:text-ink-muted",
    "[&_a]:text-accent [&_a]:underline-offset-4 hover:[&_a]:underline",
    "[&_strong]:font-semibold [&_strong]:text-ink",
    "[&_em]:italic",
    "[&_blockquote]:my-6 [&_blockquote]:border-s-2 [&_blockquote]:border-line [&_blockquote]:ps-5 [&_blockquote]:text-ink-muted",
    "[&_code]:rounded-md [&_code]:bg-surface [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[0.95rem] [&_code]:text-ink",
    "[&_pre]:my-6 [&_pre]:overflow-x-auto [&_pre]:rounded-[20px] [&_pre]:bg-surface [&_pre]:p-5",
    "[&_pre_code]:bg-transparent [&_pre_code]:p-0",
    "[&_hr]:my-8 [&_hr]:border-line",
    "[&_table]:my-6 [&_table]:w-full [&_table]:text-start",
    "[&_th]:border [&_th]:border-line [&_th]:p-2 [&_th]:text-ink",
    "[&_td]:border [&_td]:border-line [&_td]:p-2 [&_td]:text-ink-muted",
    // Embeds written in the editor can be 640px+ wide; constrain them so a
    // 42rem reading column never causes horizontal scroll on mobile.
    "[&_img]:my-6 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-[20px]",
    "[&_iframe]:my-6 [&_iframe]:aspect-video [&_iframe]:h-auto [&_iframe]:w-full [&_iframe]:max-w-full [&_iframe]:rounded-[20px] [&_iframe]:border-0",
    "[&_video]:my-6 [&_video]:h-auto [&_video]:w-full [&_video]:max-w-full [&_video]:rounded-[20px]",
].join(" ");

export function RichText({ html }: { html: string }) {
    const safe = sanitize(html);
    if (!safe) return null;

    return (
        <div
            className={RICH_TEXT_CLASSES}
            dangerouslySetInnerHTML={{ __html: safe }}
        />
    );
}
