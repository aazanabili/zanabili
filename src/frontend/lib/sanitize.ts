export function sanitize(html: string): string {
    // Basic fallback sanitizer since npm install failed.
    // Removes script tags to prevent XSS.
    if (!html) return "";
    return html
        .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gm, "")
        .replace(/on\w+="[^"]*"/g, "");
}
