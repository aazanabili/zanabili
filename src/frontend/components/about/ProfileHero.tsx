import Image from "next/image";

interface ProfileHeroProps {
    name: string;
    /** Professional one-liner shown under the name. */
    role: string;
    /** Short personal facts (born, nationality, …). */
    meta: string[];
    profileImage?: string;
}

export function ProfileHero({ name, role, meta, profileImage }: ProfileHeroProps) {
    return (
        <div className="grid items-center gap-12 md:grid-cols-[1.2fr_1fr]">
            <div>
                <h1 className="text-[clamp(2.5rem,6vw,5rem)] font-extrabold leading-[1.05] tracking-[-0.03em] text-ink">
                    {name}
                </h1>

                {role ? (
                    <p className="mt-3 text-[clamp(1.125rem,2vw,1.5rem)] leading-snug text-ink-muted">
                        {role}
                    </p>
                ) : null}

                {meta.length > 0 ? (
                    <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted">
                        {meta.map((fact) => (
                            <li key={fact} className="flex items-center gap-2">
                                <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                                {fact}
                            </li>
                        ))}
                    </ul>
                ) : null}
            </div>

            <div className="glass overflow-hidden rounded-[28px] p-1.5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-surface">
                {profileImage ? (
                    <Image
                        src={profileImage}
                        alt={name}
                        fill
                        priority
                        sizes="(max-width: 768px) 100vw, 40vw"
                        className="object-cover"
                    />
                ) : null}
            </div>
            </div>
        </div>
    );
}
