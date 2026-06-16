import DOMPurify from "isomorphic-dompurify";

export function sanitize(html: string): string {
    if (!html) return "";
    return DOMPurify.sanitize(html, {
        ALLOWED_TAGS: [
            "h1", "h2", "h3", "h4", "h5", "h6",
            "p", "br", "hr", "blockquote", "pre", "code",
            "ul", "ol", "li", "dl", "dt", "dd",
            "strong", "b", "em", "i", "u", "s", "del", "mark", "sub", "sup",
            "a", "img", "table", "thead", "tbody", "tfoot", "tr", "th", "td",
            "div", "span", "figure", "figcaption",
            "iframe", "video", "audio", "source",
        ],
        ALLOWED_ATTR: [
            "href", "target", "rel", "title",
            "src", "alt", "width", "height", "loading",
            "class", "id", "style",
            "colspan", "rowspan",
            "frameborder", "allowfullscreen", "allow",
            "controls", "autoplay", "loop", "muted",
            "srcset", "sizes",
        ],
        ALLOW_DATA_ATTR: true,
        ALLOWED_URI_REGEXP: /^(?:(?:https?|ftp):\/\/|\/)/i,
    });
}
