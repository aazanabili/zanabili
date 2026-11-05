export function SectionHeader({ eyebrow, title, sub, align = "start" }: { eyebrow: string; title: string; sub?: string; align?: "start" | "center" }) {
  return (
    <div className={`max-w-3xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      <p className="text-accent text-[0.8125rem] font-semibold uppercase tracking-[0.08em]">{eyebrow}</p>
      <h2 className="mt-3 text-[clamp(2.25rem,5vw,4rem)] font-bold tracking-[-0.02em] text-ink leading-[1.1]">{title}</h2>
      {sub && <p className="mt-4 text-ink-muted text-[1.0625rem] leading-relaxed">{sub}</p>}
    </div>
  );
}
