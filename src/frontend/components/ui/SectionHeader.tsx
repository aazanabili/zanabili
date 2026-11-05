export function SectionHeader({
  eyebrow,
  title,
  sub,
  align = "start",
  as: Heading = "h2",
}: {
  eyebrow: string;
  title: string;
  sub?: string;
  align?: "start" | "center";
  /** Heading level for the title. Use "h1" when this header is the page's top
   * heading, so every page keeps exactly one h1 in its document outline. */
  as?: "h1" | "h2";
}) {
  return (
    <div className={`max-w-3xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      <p className="text-accent text-[0.8125rem] font-semibold uppercase tracking-[0.08em]">{eyebrow}</p>
      <Heading className="mt-3 text-[clamp(2.25rem,5vw,4rem)] font-bold tracking-[-0.02em] text-ink leading-[1.1]">{title}</Heading>
      {sub && <p className="mt-4 text-ink-muted text-[1.0625rem] leading-relaxed">{sub}</p>}
    </div>
  );
}
