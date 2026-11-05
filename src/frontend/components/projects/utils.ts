/** Shared helpers for the projects list + case-study detail pages. */

/** Strip HTML tags and collapse whitespace, optionally truncating with an ellipsis. */
export function plainText(value: unknown, max = 160): string {
    const text = typeof value === "string" ? value : "";
    const stripped = text.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    if (!stripped) return "";
    return stripped.length > max ? `${stripped.slice(0, max).trimEnd()}…` : stripped;
}

/** Local paths are served by this app; remote hosts must bypass the image optimizer. */
export function isLocalSrc(src: string): boolean {
    return src.startsWith("/");
}

/** Year of a project, derived from its creation timestamp (no dedicated year field exists). */
export function projectYear(project: { createdAt?: string }): number | null {
    if (!project?.createdAt) return null;
    const date = new Date(project.createdAt);
    if (Number.isNaN(date.getTime())) return null;
    return date.getFullYear();
}
