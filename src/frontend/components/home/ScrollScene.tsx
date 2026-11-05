"use client";

import { useRef } from "react";
import {
    motion,
    useReducedMotion,
    useScroll,
    useTransform,
    type MotionValue,
} from "framer-motion";
import { useTranslations } from "next-intl";
import { HeroHeader } from "@/frontend/components/HeroHeader";

type Kind = "kw" | "fn" | "id" | "dim";
type Token = { k: Kind; v: string };
type Line = { side: 1 | -1; tokens: Token[] };

/** Decorative snippet. Real hero copy stays in HeroHeader, not here. */
const LINES: Line[] = [
    {
        side: -1,
        tokens: [
            { k: "kw", v: "export async function " },
            { k: "fn", v: "compose" },
            { k: "dim", v: "(brief: Brief) {" },
        ],
    },
    {
        side: 1,
        tokens: [
            { k: "kw", v: "  const " },
            { k: "id", v: "surface" },
            { k: "dim", v: " = await " },
            { k: "fn", v: "glass" },
            { k: "dim", v: "(brief);" },
        ],
    },
    {
        side: -1,
        tokens: [
            { k: "kw", v: "  const " },
            { k: "id", v: "api" },
            { k: "dim", v: " = " },
            { k: "fn", v: "contract" },
            { k: "dim", v: "(brief.intent);" },
        ],
    },
    {
        side: 1,
        tokens: [
            { k: "kw", v: "  const " },
            { k: "id", v: "saved" },
            { k: "dim", v: " = await " },
            { k: "id", v: "db" },
            { k: "dim", v: "." },
            { k: "fn", v: "commit" },
            { k: "dim", v: "(api);" },
        ],
    },
    {
        side: -1,
        tokens: [
            { k: "kw", v: "  return " },
            { k: "fn", v: "deploy" },
            { k: "dim", v: "({ surface, api, saved });" },
        ],
    },
    {
        side: 1,
        tokens: [{ k: "dim", v: "}" }],
    },
];

const TOKEN_CLASS: Record<Kind, string> = {
    kw: "text-accent",
    fn: "text-ink",
    id: "text-ink",
    dim: "text-ink-muted",
};

function lineText(line: Line) {
    return line.tokens.map((token) => token.v).join("");
}

const FULL_CODE = LINES.map(lineText).join("\n");

function Tokens({ tokens }: { tokens: Token[] }) {
    return (
        <>
            {tokens.map((token, index) => (
                <span key={index} className={TOKEN_CLASS[token.k]}>
                    {token.v}
                </span>
            ))}
        </>
    );
}

function CodeLine({
    line,
    index,
    progress,
}: {
    line: Line;
    index: number;
    progress: MotionValue<number>;
}) {
    const start = 0.08 + index * 0.12;
    const end = start + 0.1;
    const travel = useTransform(progress, [start, end], [line.side * 42, 0]);
    const x = useTransform(travel, (value) => `${value}vw`);
    const opacity = useTransform(progress, [start, start + 0.03], [0, 1]);
    const clipPath = useTransform(progress, [start, end], ["inset(0 100% 0 0)", "inset(0 0% 0 0)"]);
    const caret = useTransform(
        progress,
        [end - 0.012, end, Math.min(end + 0.035, 0.97)],
        [0, 1, 0]
    );

    return (
        <div className="flex items-baseline gap-3" dir="ltr">
            <span className="w-4 shrink-0 select-none text-end font-mono text-[0.6875rem] tabular-nums text-ink-muted/80" aria-hidden="true">
                {index + 1}
            </span>
            <motion.div
                className="code-fly relative min-w-0 whitespace-pre font-mono text-[0.75rem] leading-7 text-ink sm:text-[0.8125rem]"
                style={{ x, opacity, clipPath }}
            >
                <Tokens tokens={line.tokens} />
                <motion.span
                    aria-hidden="true"
                    className="ms-px inline-block h-[1.05em] w-px translate-y-px bg-accent align-middle"
                    style={{ opacity: caret }}
                />
            </motion.div>
        </div>
    );
}

interface ScrollSceneProps {
    title: string;
    subtitle: string;
    availabilityStatus?: "available" | "busy" | "limited";
    whatsappUrl?: string | null;
}

export function ScrollScene({ title, subtitle, availabilityStatus, whatsappUrl }: ScrollSceneProps) {
    const t = useTranslations("HomePage");
    const reduced = useReducedMotion();
    const sceneRef = useRef<HTMLElement>(null);
    const { scrollYProgress } = useScroll({
        target: sceneRef,
        offset: ["start start", "end end"],
    });
    const hintOpacity = useTransform(scrollYProgress, [0, 0.08], [1, 0]);

    return (
        <section
            id="about"
            ref={sceneRef}
            className="scroll-scene relative"
            aria-label={t("sceneLabel")}
        >
            <div className="scroll-scene-pin sticky top-16 flex h-[calc(100svh-4rem)] items-center overflow-hidden">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(10,132,255,0.08),transparent)]"
                />
                <div className="container relative z-10 mx-auto flex w-full flex-col items-center px-4 py-8">
                    <HeroHeader
                        title={title}
                        subtitle={subtitle}
                        availabilityStatus={availabilityStatus}
                        whatsappUrl={whatsappUrl}
                        density="scene"
                    />

                    <div
                        className="glass mt-8 w-full max-w-xl rounded-[28px] px-4 py-4 sm:mt-10 sm:px-6 sm:py-5"
                        dir="ltr"
                    >
                        <div className="mb-3 flex items-center gap-1.5" aria-hidden="true">
                            <span className="size-2 rounded-full bg-ink-muted/40" />
                            <span className="size-2 rounded-full bg-ink-muted/40" />
                            <span className="size-2 rounded-full bg-ink-muted/40" />
                            <span className="ms-2 font-mono text-[0.6875rem] tracking-wide text-ink-muted">
                                compose.ts
                            </span>
                        </div>
                        <p className="sr-only">{t("codeLabel")}</p>
                        <pre className="sr-only">{FULL_CODE}</pre>
                        <div aria-hidden="true">
                            {LINES.map((line, index) => (
                                <CodeLine
                                    key={index}
                                    line={line}
                                    index={index}
                                    progress={scrollYProgress}
                                />
                            ))}
                        </div>
                        <noscript>
                            <pre className="overflow-x-auto font-mono text-[0.75rem] leading-7 text-ink">{FULL_CODE}</pre>
                        </noscript>
                    </div>
                </div>

                <motion.p
                    style={{ opacity: reduced ? 0 : hintOpacity }}
                    className="pointer-events-none absolute inset-x-0 bottom-8 z-10 text-center text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-ink-muted"
                >
                    {t("scrollHint")}
                </motion.p>
                {reduced ? null : (
                    <motion.div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 z-10 h-px origin-left bg-accent rtl:origin-right"
                        style={{ scaleX: scrollYProgress }}
                    />
                )}
            </div>
        </section>
    );
}
