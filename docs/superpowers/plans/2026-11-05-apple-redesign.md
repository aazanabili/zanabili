# Zanabili.dev Apple-Like Redesign — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the entire site (public + admin) to an Apple-like light minimal identity — new tokens, typography, restructured page sections, optional dark mode — with zero functionality changes.

**Architecture:** Design-token-first rewrite of `globals.css` → restyle the shadcn/ui kit → rebuild shared chrome (Navbar/Footer) → rebuild each page section with a shared motion/header kit → restyle admin → remove Three.js (gated on deletion approval). All data flows (Server Actions, MongoDB, i18n fallbacks) are untouched; only presentation code changes.

**Tech Stack:** Next.js 16 App Router, Tailwind CSS v4 (`@theme` tokens), next-themes (dark mode), framer-motion (reveals; already installed), next/font (Inter + IBM Plex Sans Arabic), shadcn/ui New York.

**Spec:** `docs/superpowers/specs/2026-11-05-apple-redesign-design.md`

## Global Constraints

- Colors (light): bg `#FFFFFF`, surface `#F5F5F7`, ink `#1D1D1F`, ink-muted `#6E6E73`, accent `#0071E3`, border `rgba(0,0,0,0.08)`.
- Colors (dark): bg `#000000`, surface `#1D1D1F`, ink `#F5F5F7`, ink-muted `#A1A1AA`, accent `#0A84FF`, border `rgba(255,255,255,0.12)`.
- Fonts: Latin `Inter` (400/500/600/700/800), Arabic `IBM Plex Sans Arabic` (400/500/600/700) via `next/font`; admin keeps Geist. No Cairo after Task 1 (except backup data — never in code).
- Type scale: hero `clamp(3rem, 8vw, 6.5rem)` w800 tracking `-0.03em` lh 1.05; section display `clamp(2.25rem, 5vw, 4rem)` w700 `-0.02em`; heading `clamp(1.5rem, 3vw, 2.25rem)` w600; body `1.0625rem`–`1.125rem` lh 1.7; eyebrow `0.8125rem` w600 uppercase tracking `0.08em`.
- Radii: `12px / 20px / 28px / 9999px`. Shadows: `0 1px 2px rgba(0,0,0,.04)`, `0 2px 8px rgba(0,0,0,.04)`, `0 12px 40px rgba(0,0,0,.06)`. No card borders (hairline dividers only).
- Section vertical padding `clamp(5rem, 12vw, 10rem)`. Content widths: reading `42rem`, standard `72rem`, wide `80rem`.
- Motion: 200–600ms, `cubic-bezier(0.22, 1, 0.36, 1)`; reveal = fade + 24px rise, once; everything off under `prefers-reduced-motion` (framer-motion `useReducedMotion`).
- i18n: en/ar/de all styled; use logical CSS props (`ps-/pe-/ms-/me-`, `text-start`); RTL must be verified per page.
- No backend/Server Action/model/schema changes. No new features. `npm run build` + `npm run lint` pass at every task end.
- Terminal commands run via WSL: `wsl.exe -d Ubuntu -- bash -lc '<cmd>'` (never `$( )` inside; use `npx --yes tsx` for `.ts` scripts). Project path in WSL: `/mnt/h/projects/portfolio`.
- Commits: follow the per-task commit steps ONLY if the user approved committing in the execution handoff; otherwise leave changes staged-free in the working tree.
- Three.js files/dependencies are deleted ONLY in Task 12 and ONLY after explicit user approval of the deletion list (standing user rule).

---

### Task 1: Design Tokens + Fonts

**Files:**
- Modify: `src/app/globals.css` (full rewrite of theme block)
- Modify: `src/app/[locale]/layout.tsx` (fonts + body classes)
- Modify: `src/app/admin/layout.tsx` (token-compatible body classes only)

**Interfaces:**
- Produces: CSS variables `--color-bg`, `--color-surface`, `--color-ink`, `--color-ink-muted`, `--color-accent`, `--color-line` (light + `.dark` values), Tailwind classes `bg-bg`, `bg-surface`, `text-ink`, `text-ink-muted`, `text-accent`, `border-line`, `shadow-soft`, `shadow-card`, `shadow-lift`, `radius-card` (28px), `radius-panel` (20px), `radius-pill` (9999px), font utility `font-sans` bound to Inter → IBM Plex Sans Arabic fallback.

- [ ] **Step 1: Rewrite `src/app/globals.css` theme block** — replace the neon `@theme inline` color entries and `:root`/`.dark` variable blocks with:

```css
@import "tailwindcss";
@import "tw-animate-css";
@plugin "@tailwindcss/typography";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-bg: var(--bg);
  --color-surface: var(--surface);
  --color-ink: var(--ink);
  --color-ink-muted: var(--ink-muted);
  --color-accent: var(--accent);
  --color-line: var(--line);
  --font-sans: var(--font-inter), var(--font-plex-ar), system-ui, sans-serif;

  /* keep shadcn bridge vars (card, popover, input, ring, chart...) wired to the new palette */
  --color-background: var(--bg);
  --color-foreground: var(--ink);
  --color-card: var(--surface);
  --color-card-foreground: var(--ink);
  --color-popover: var(--surface);
  --color-popover-foreground: var(--ink);
  --color-primary: var(--accent);
  --color-primary-foreground: #ffffff;
  --color-secondary: var(--surface);
  --color-secondary-foreground: var(--ink);
  --color-muted: var(--surface);
  --color-muted-foreground: var(--ink-muted);
  --color-accent-foreground: #ffffff; /* user ruling 2026-11-05: white-on-accent (plan initially said var(--accent) — blue-on-blue defect) */
  --color-destructive: #dc2626;
  --color-border: var(--line);
  --color-input: var(--line);
  --color-ring: var(--accent);
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 20px;
  --radius-xl: 28px;
  --shadow-soft: 0 1px 2px rgba(0, 0, 0, 0.04);
  --shadow-card: 0 2px 8px rgba(0, 0, 0, 0.04);
  --shadow-lift: 0 12px 40px rgba(0, 0, 0, 0.06);
}

:root {
  --bg: #ffffff;
  --surface: #f5f5f7;
  --ink: #1d1d1f;
  --ink-muted: #6e6e73;
  --accent: #0071e3;
  --line: rgba(0, 0, 0, 0.08);
  --shadow-soft: 0 1px 2px rgba(0, 0, 0, 0.04);
  --shadow-card: 0 2px 8px rgba(0, 0, 0, 0.04);
  --shadow-lift: 0 12px 40px rgba(0, 0, 0, 0.06);
  color-scheme: light;
}

.dark {
  --bg: #000000;
  --surface: #1d1d1f;
  --ink: #f5f5f7;
  --ink-muted: #a1a1aa;
  --accent: #0a84ff;
  --line: rgba(255, 255, 255, 0.12);
  --shadow-soft: 0 1px 2px rgba(0, 0, 0, 0.5);
  --shadow-card: 0 2px 8px rgba(0, 0, 0, 0.5);
  --shadow-lift: 0 12px 40px rgba(0, 0, 0, 0.55);
  color-scheme: dark;
}

html { scroll-behavior: smooth; }
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}

body { background: var(--bg); color: var(--ink); }
```

Keep any unrelated existing utility classes that other files import (search `globals.css` consumers first); remove only neon-specific utilities (`bg-primary/20 blur`-style helpers, glass classes) after grepping that no component uses them — replacements land in later tasks, so for THIS task only redefine tokens and leave component classes compiling.

- [ ] **Step 2: Fonts in `src/app/[locale]/layout.tsx`** — replace Cairo import/definition:

```tsx
import { Inter, IBM_Plex_Sans_Arabic } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", weight: ["400","500","600","700","800"], display: "swap" });
const plexAr = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], variable: "--font-plex-ar", weight: ["400","500","600","700"], display: "swap" });
```

Body className: `` `${inter.variable} ${plexAr.variable} antialiased min-h-screen bg-bg text-ink font-sans` ``. Keep `<DynamicThreeBackground />` for now (removed in Task 12). Keep theme provider wiring as-is.

- [ ] **Step 3: Admin layout** — ensure `src/app/admin/layout.tsx` body uses `bg-bg text-ink` (Geist classes unchanged).

- [ ] **Step 4: Verify**

Run: `wsl.exe -d Ubuntu -- bash -lc 'cd /mnt/h/projects/portfolio && npm run build'`
Expected: build passes; pages render (may look half-styled — expected mid-migration).

Run: `wsl.exe -d Ubuntu -- bash -lc 'cd /mnt/h/projects/portfolio && npm run lint'`
Expected: no errors.

- [ ] **Step 5: Commit** (if approved): `git add src/app/globals.css src/app/[locale]/layout.tsx src/app/admin/layout.tsx && git commit -m "feat(design): new Apple-like design tokens and fonts"`

---

### Task 2: shadcn/ui Kit Restyle

**Files:**
- Modify: `src/frontend/components/ui/button.tsx`, `card.tsx`, `badge.tsx`, `input.tsx`, `textarea.tsx`, `label.tsx`, `dialog.tsx`, `alert-dialog.tsx`, `dropdown-menu.tsx`, `tabs.tsx`, `popover.tsx`, `checkbox.tsx`, `scroll-area.tsx`

**Interfaces:**
- Produces: `Button` variants `default | secondary | ghost | destructive | link` with pill radius; `Card` with `radius-card` + `shadow-card`; `Badge` pill neutral; input family with `h-12 rounded-2xl bg-surface`.

- [ ] **Step 1: `button.tsx`** — replace variant classes (keep API/shadcn structure):

```tsx
default: "bg-accent text-white hover:bg-accent/90 rounded-full h-11 px-6 font-medium shadow-soft",
secondary: "bg-surface text-ink hover:bg-surface/70 rounded-full h-11 px-6 font-medium",
ghost: "text-ink hover:bg-surface rounded-full h-11 px-6",
destructive: "bg-red-600 text-white hover:bg-red-700 rounded-full h-11 px-6",
link: "text-accent underline-offset-4 hover:underline",
```
Focus ring everywhere: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-bg`. Sizes map to `h-9/h-11/h-12` with `rounded-full px-4/6/8`.

- [ ] **Step 2: `card.tsx`** — `rounded-[28px] bg-white dark:bg-surface shadow-card border-0`; `CardTitle` `text-ink font-semibold`; `CardDescription` `text-ink-muted`; remove glass classes.

- [ ] **Step 3: Form primitives** — `input.tsx`/`textarea.tsx`: `h-12 rounded-2xl bg-surface border-0 shadow-soft text-ink placeholder:text-ink-muted focus-visible:ring-2 focus-visible:ring-accent/40`; `textarea.tsx`: `rounded-2xl min-h-[120px]`; `label.tsx`: `text-ink font-medium text-sm`; `checkbox.tsx`: `rounded-[6px] data-[state=checked]:bg-accent`.

- [ ] **Step 4: Overlays + misc** — `dialog.tsx`/`alert-dialog.tsx` content: `rounded-[28px] bg-white dark:bg-surface shadow-lift border-0`; `dropdown-menu.tsx`/`popover.tsx`: `rounded-[20px] bg-white dark:bg-surface shadow-lift border-0`, items `rounded-xl`; `tabs.tsx`: list `bg-surface rounded-full p-1`, trigger `rounded-full data-[state=active]:bg-white dark:data-[state=active]:bg-bg data-[state=active]:shadow-soft`; `badge.tsx`: `rounded-full bg-surface text-ink-muted border-0`; `scroll-area.tsx` unchanged.

- [ ] **Step 5: Verify** — `npm run build` + `npm run lint` via WSL. Visual: admin login page shows pill buttons and rounded inputs.

- [ ] **Step 6: Commit** (if approved): `git add src/frontend/components/ui && git commit -m "feat(design): restyle ui kit to new tokens"`

---

### Task 3: Navbar, ThemeToggle, LocaleSwitcher, Footer

**Files:**
- Modify: `src/frontend/components/Navbar.tsx`, `NavbarContainer.tsx`, `ThemeToggle.tsx`, `LocaleSwitcher.tsx`, `Footer.tsx`

**Interfaces:**
- Consumes: Task 1/2 classes. Produces: `Navbar` (sticky frosted light bar, mobile sheet), `Footer` (surface bg, 3 link columns + locale switcher + legal).

- [ ] **Step 1: `Navbar.tsx`** — sticky header: `sticky top-0 z-50 bg-white/75 dark:bg-bg/75 backdrop-blur-xl border-b border-line`; wordmark `<Link>` text: `Zanabili` in `font-extrabold tracking-tight text-ink` + `.dev` in `text-ink-muted font-medium`; links `text-ink-muted hover:text-ink text-[0.9375rem] font-medium`, active link `text-ink`; CTA button = `Button default h-9 px-5 text-sm`. Mobile menu: white full-width sheet `bg-white dark:bg-bg` with large stacked links `text-2xl font-semibold`, opened via shadcn `Sheet` or existing pattern. Use `ps-/pe-` padding utilities for RTL.

- [ ] **Step 2: `ThemeToggle.tsx`** — sun/moon lucide icons in `rounded-full hover:bg-surface size-9` ghost button; no color accents.

- [ ] **Step 3: `LocaleSwitcher.tsx`** — pill dropdown `rounded-full bg-surface h-9 px-4 text-sm`; current locale uppercase 2-letter code.

- [ ] **Step 4: `Footer.tsx`** — `bg-surface` section, `border-t border-line`: wordmark + one-line tagline `text-ink-muted`; three columns (Navigation / Services / Connect) `text-sm text-ink-muted hover:text-ink` links; bottom row `text-xs text-ink-muted` with © year, locale switcher, Privacy link. Use grid `grid-cols-2 md:grid-cols-4` with logical spacing.

- [ ] **Step 5: Verify** — build + lint via WSL; visual: navbar frosted on white, footer neutral gray, RTL mirrored on `ar`.

- [ ] **Step 6: Commit** (if approved): `git commit -m "feat(design): navbar, footer, theme/locale controls"`

**Fix round 1 (user-ruled 2026-11-05, after task review):**
- **Active nav state must not rely on color alone** (WCAG 1.4.1). Add `aria-current={isActive ? "page" : undefined}` to desktop AND mobile nav links, plus a non-color cue that fits the Apple aesthetic — e.g. `font-semibold` on the active item (weight, not the old neon underline).
- **Light must be the real default**: remove `enableSystem` from the ThemeProvider in `src/app/[locale]/layout.tsx` so a first-time visitor always boots light (the approved spec says "light default + optional dark"; with `enableSystem` an OS-dark visitor boots dark). Keep `attribute="class"`, `defaultTheme="light"`, and `disableTransitionOnChange` as-is.

---

### Task 3b: Privacy Page (user-ruled 2026-11-05)

**Files:**
- Create: `src/app/[locale]/privacy/page.tsx`
- Modify: `messages/en.json`, `messages/ar.json`, `messages/de.json` (add `PrivacyPage` namespace — same key set in all three)
- Modify: `src/app/sitemap.ts` (add the privacy route to the static route list if it enumerates routes)

**Interfaces:**
- Produces: a real `/privacy` page (locale-prefixed like every other public page) so the footer's Privacy link resolves instead of 404.

- [ ] **Step 1: Gather facts from the codebase before writing copy** — verify what the site actually does: the contact form's stored fields (see `src/backend/models/ContactLog.ts` and `src/backend/actions/contact.ts` — it logs the sender IP), what is stored in localStorage (`next-themes` theme, `next-intl` locale cookie, `cookie_consent` in `CookieConsent.tsx`), and that no analytics/tracking scripts are loaded (grep the public pages for GA/analytics/pixel). The contact email comes from SiteConfig (`social` config). Do NOT invent claims: every statement must be true of this codebase.
- [ ] **Step 2: Copy** — localized (en/ar/de) sections: title + last-updated date, "What we collect" (contact form: name, email, message, sender IP — and why: spam prevention), "Cookies and local storage" (theme preference, locale, consent flag — all localStorage/cookies, no third-party tracking), "Third parties" (honest statement of what is used — e.g. hosting/database provider by name only if it is verifiable from the repo; otherwise say no advertising/third-party tracking cookies), and "Contact" (email + link to the contact section). Keep it factual and short — this is a portfolio, not a legal treatise.
- [ ] **Step 3: Page layout** — Apple-like reading page: `max-w-[42rem]` column, hero title `text-[clamp(2.25rem,5vw,3.5rem)] font-bold tracking-[-0.02em] text-ink`, section headings `text-xl font-semibold text-ink`, body `text-[1.0625rem] leading-[1.8] text-ink-muted`, generous spacing. Use the `Reveal` + `SectionHeader` kit from Task 4 if it exists by then, otherwise plain markup that matches.
- [ ] **Step 4: Metadata + sitemap** — `generateMetadata` with a localized title/description (per-page metadata is an SEO requirement); add the route to `src/app/sitemap.ts` static routes so it is discoverable.
- [ ] **Step 5: Verify** — build passes; `/en/privacy`, `/ar/privacy`, `/de/privacy` return 200 with the correct `lang`/`dir`; footer link resolves; scoped lint clean.
- [ ] **Step 6: Commit** (if approved): `git commit -m "feat(content): add localized privacy page"`

---

### Task 4: Motion + Section Kit (shared)

**Files:**
- Create: `src/frontend/components/motion/Reveal.tsx`
- Create: `src/frontend/components/ui/SectionHeader.tsx`

**Interfaces:**
- Produces: `Reveal({ children, delay?, className? })` — framer-motion fade+rise (24px), once, auto-disabled on reduced motion. `SectionHeader({ eyebrow, title, sub?, align? })` — eyebrow (accent, uppercase) + display title + gray sub.

```tsx
// src/frontend/components/motion/Reveal.tsx
"use client";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}
```

```tsx
// src/frontend/components/ui/SectionHeader.tsx
export function SectionHeader({ eyebrow, title, sub, align = "start" }: { eyebrow: string; title: string; sub?: string; align?: "start" | "center" }) {
  return (
    <div className={`max-w-3xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      <p className="text-accent text-[0.8125rem] font-semibold uppercase tracking-[0.08em]">{eyebrow}</p>
      <h2 className="mt-3 text-[clamp(2.25rem,5vw,4rem)] font-bold tracking-[-0.02em] text-ink leading-[1.1]">{title}</h2>
      {sub && <p className="mt-4 text-ink-muted text-[1.0625rem] leading-relaxed">{sub}</p>}
    </div>
  );
}
```

- [ ] **Step 1: Write both files** (code above).
- [ ] **Step 2: Verify** — `npm run build` via WSL (components compile; unused yet is fine).
- [ ] **Step 3: Commit** (if approved): `git commit -m "feat(design): reveal motion + section header kit"`

---

### Task 5: Home Page Rebuild

**Files:**
- Modify: `src/app/[locale]/page.tsx` (section structure)
- Modify: `src/frontend/components/HeroHeader.tsx`, `SocialProof.tsx`, `TestimonialsSection.tsx`, `ProjectCTA.tsx`, `ContactForm.tsx`, `ContactFormContainer.tsx`, `ContactInfoCard.tsx`

**Interfaces:**
- Consumes: `Reveal`, `SectionHeader`, Button/Card tokens. Produces: page sections in order Hero → Trust → Services → Selected Work → Skills → Testimonial → Latest Posts → CTA.

- [ ] **Step 1: Hero** — full-viewport section `min-h-[92vh] flex items-center`, background = soft radial gradient div: `absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(0,113,227,0.08),transparent)]`. `HeroHeader.tsx`: title `text-[clamp(3rem,8vw,6.5rem)] font-extrabold tracking-[-0.03em] leading-[1.05] text-ink`; subtitle `mt-6 text-ink-muted text-[clamp(1.125rem,2vw,1.5rem)] max-w-2xl`; availability chip `inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2 text-sm text-ink-muted` with a `size-2 rounded-full` dot (`bg-emerald-500` available / `bg-amber-500` limited / `bg-red-500` busy); CTAs = primary `Button` + tertiary link (`text-accent font-medium` + `ArrowRight` 18px). `Sparkles`/neon decoratives removed.

- [ ] **Step 2: Trust bar** — `SocialProof.tsx`: row `grid grid-cols-2 divide-x divide-line` (RTL-safe: `divide-x` + `border-s` fallback), each stat: value `text-[clamp(2.5rem,6vw,4.5rem)] font-bold text-ink tabular-nums` + label `text-ink-muted text-sm mt-1`. Wrap in `Reveal`.

- [ ] **Step 3: Services preview** — `SectionHeader` eyebrow/title from `Navigation`/`HomePage` i18n keys (reuse existing translation keys — do NOT add message keys unless missing; if missing, add to all three `messages/*.json`); cards `grid gap-6 md:grid-cols-3`, each: `Card` with icon in `size-12 rounded-full bg-surface flex items-center justify-center text-accent`, title `mt-5 text-xl font-semibold`, line `mt-2 text-ink-muted`, arrow link `mt-4 inline-flex items-center gap-1 text-accent text-sm font-medium` (`ArrowRight` flips via `rtl:rotate-180`).

- [ ] **Step 4: Selected work** — fetch featured projects as today; render 2–3 alternating blocks `grid md:grid-cols-2 gap-12 items-center` with `md:[&>*:first-child]:order-2` alternating per index; image `rounded-[28px] shadow-card aspect-[16/10] object-cover` via `next/image`; text side: `SectionHeader`-style title + one line + `View project →` link. Mobile: image above text always.

- [ ] **Step 5: Skills strip** — wrap skill names `flex flex-wrap gap-x-8 gap-y-3 justify-center text-ink-muted text-lg font-medium` with `·` separators via `after:content-['·']` on non-last items (RTL-safe), each name `hover:text-ink transition-colors`.

- [ ] **Step 6: Testimonial** — `TestimonialsSection.tsx` reworked to ONE quote: `max-w-4xl mx-auto text-center`, quote `text-[clamp(1.5rem,3.5vw,2.5rem)] font-semibold text-ink leading-[1.35]` with `“ ”` typographic quotes, attribution `mt-6 text-ink-muted text-sm`. Show the first published testimonial (existing fetch); if empty, hide section.

- [ ] **Step 7: Latest posts** — reuse `BlogCard` internals but plain: `grid gap-8 md:grid-cols-3`, image `rounded-[20px] aspect-[16/10]`, date `text-xs text-ink-muted`, title `mt-2 text-lg font-semibold text-ink hover:text-accent`.

- [ ] **Step 8: Final CTA + contact** — `ProjectCTA.tsx` becomes the closing section: `bg-surface rounded-[28px] px-8 py-16 md:px-16` block with display headline + compact contact form (name/email/message fields from Task 2, submit `Button default`) + `ContactInfoCard` rows (`flex items-center gap-3 text-ink-muted` with 20px lucide icons, links `hover:text-accent`). WhatsApp link preserved (existing `waUrl` logic).

- [ ] **Step 9: Verify** — build + lint; visual desktop/mobile; RTL check on `/ar`.

- [ ] **Step 10: Commit** (if approved): `git commit -m "feat(design): home page apple-like restructure"`

---

### Task 6: About Page

**Files:**
- Modify: `src/app/[locale]/about/page.tsx`, `src/frontend/components/about/ProfileHero.tsx`

- [ ] **Step 1: Hero** — `ProfileHero.tsx`: 2-col `grid md:grid-cols-[1.2fr,1fr] gap-12 items-center`; name `text-[clamp(2.5rem,6vw,5rem)] font-extrabold tracking-[-0.03em] text-ink`; role line `mt-3 text-ink-muted text-[clamp(1.125rem,2vw,1.5rem)]`; portrait `rounded-[28px] shadow-lift aspect-[4/5] object-cover`.
- [ ] **Step 2: Story** — narrow column `max-w-[42rem] mx-auto` paragraphs `text-[1.125rem] leading-[1.8] text-ink-muted` with first paragraph `text-ink` (drop-cap optional).
- [ ] **Step 3: Timeline** — vertical `border-s border-line ps-8` (RTL mirrors), each entry `relative` with dot `absolute -start-[1.375rem] top-2 size-3 rounded-full bg-accent`; year `text-sm font-semibold text-accent`, title `text-xl font-semibold text-ink`, description `mt-1 text-ink-muted`.
- [ ] **Step 4: Values** — `grid gap-6 md:grid-cols-3`, each `Card` with number `text-sm text-accent font-semibold` (01/02/03), title, two-line description.
- [ ] **Step 5: CTA** — closing `text-center` block: display line + `Button default` to contact (home `#contact` anchor).
- [ ] **Step 6: Verify** — build/lint; visual + RTL. Commit (if approved): `feat(design): about page`.

---

### Task 7: Services Page

**Files:**
- Modify: `src/app/[locale]/services/page.tsx`, `src/frontend/components/services/CatalogSection.tsx`, `TermsAccordion.tsx`

- [ ] **Step 1: Hero** — centered `SectionHeader` style: eyebrow + display title + sub, `pt-32 pb-20`.
- [ ] **Step 2: Catalog** — `CatalogSection.tsx`: large cards `grid gap-8 md:grid-cols-2` (or 3 if items > 6): `Card` padding `p-10`, icon circle (as Task 5 §3), title `text-2xl font-semibold`, description `mt-3 text-ink-muted leading-relaxed`, features list `mt-5 space-y-2 text-sm text-ink-muted` with `Check` 16px `text-accent` (lucide).
- [ ] **Step 3: Terms accordion** — `TermsAccordion.tsx` via shadcn `Accordion`: items `border-b border-line py-2`, trigger `text-lg font-medium text-ink hover:no-underline py-5`, plus/minus icon `text-ink-muted`, content `text-ink-muted leading-relaxed pb-5 max-w-3xl`.
- [ ] **Step 4: CTA** — closing centered block (same pattern as Task 5 §8 header + Button).
- [ ] **Step 5: Verify** — build/lint + visual + RTL. Commit (if approved).

---

### Task 8: Projects (List + Case-Study Detail)

**Files:**
- Modify: `src/app/[locale]/projects/page.tsx`, `src/app/[locale]/projects/[slug]/page.tsx`

- [ ] **Step 1: List** — hero (SectionHeader) + `grid gap-8 md:grid-cols-2`: card = image `rounded-[28px] shadow-card aspect-[16/10] object-cover` + row: title `text-2xl font-semibold text-ink` + year `text-ink-muted text-sm`; one-liner `mt-2 text-ink-muted`; tag pills `rounded-full bg-surface px-3 py-1 text-xs text-ink-muted`. Card is one `<Link>` with `group` + image `group-hover:-translate-y-1 transition-transform duration-300`.
- [ ] **Step 2: Detail (case study)** — full-bleed hero image `h-[60vh] object-cover` with title overlay `absolute bottom-0 p-8 md:p-16` on gradient scrim `bg-gradient-to-t from-black/60 to-transparent`, title `text-white text-[clamp(2.25rem,5vw,4rem)] font-bold` (works on both themes).
- [ ] **Step 3: Meta strip** — `border-b border-line py-6`, `flex flex-wrap gap-x-12 gap-y-3`: Role / Year / Stack; each `label text-xs uppercase tracking-[0.08em] text-ink-muted` + `value mt-1 text-ink font-medium`. Stack items as pill badges.
- [ ] **Step 4: Narrative** — sections The Challenge / The Approach / The Result: `max-w-[42rem]` text column alternating with full-width image blocks `rounded-[28px] shadow-card`; each section anchored `SectionHeader` (small) + `text-[1.125rem] leading-[1.8] text-ink-muted`. Respect existing localized content fields and sanitized HTML rendering (keep `sanitize.ts` usage).
- [ ] **Step 5: Footer nav** — "Next project" block `bg-surface rounded-[28px] p-10` with next project title `text-2xl font-semibold` + `ArrowRight` (RTL `rotate-180`).
- [ ] **Step 6: Verify** — build/lint + visual + RTL + JSON-LD still present (`CreativeWork`, `BreadcrumbList`). Commit (if approved).

---

### Task 9: Blog (List + Post)

**Files:**
- Modify: `src/app/[locale]/blog/page.tsx`, `src/app/[locale]/blog/[slug]/page.tsx`, `src/frontend/components/blog/BlogCard.tsx`, `BlogList.tsx`

- [ ] **Step 1: List** — hero + editorial rows: `grid md:grid-cols-[2fr,3fr] gap-10 items-center` per post (image left, text right; alternate `md:[&>*:first-child]:order-2` for every 2nd row): image `rounded-[20px] aspect-[16/10]`, date `text-xs text-ink-muted`, title `text-[clamp(1.375rem,2.5vw,2rem)] font-semibold text-ink hover:text-accent`, excerpt `mt-2 text-ink-muted line-clamp-2`, `Read more →` link.
- [ ] **Step 2: Post header** — `max-w-[42rem] mx-auto`: date · reading-time meta row `text-sm text-ink-muted`; title `text-[clamp(2.25rem,5vw,3.5rem)] font-bold tracking-[-0.02em] text-ink leading-[1.1]`; author row if present.
- [ ] **Step 3: Prose body** — `prose prose-lg dark:prose-invert prose-headings:text-ink prose-p:text-ink-muted prose-a:text-accent max-w-[42rem] mx-auto` around sanitized HTML (keep `sanitize.ts` + `ImageZoomWrapper` + `Lightbox` wiring).
- [ ] **Step 4: Related posts** — `border-t border-line pt-12 mt-16`, SectionHeader small + 3 plain cards (reuse Task 5 §7 pattern).
- [ ] **Step 5: Verify** — build/lint + visual + RTL + `BlogPosting` JSON-LD intact. Commit (if approved).

---

### Task 10: Remaining Shared Components

**Files:**
- Modify: `src/frontend/components/CookieConsent.tsx`, `ScrollToTop.tsx`, `SpotlightCard.tsx`, `ContactForm.tsx` (leftover states), `src/app/[locale]/blog/[slug]` any shared bits.

- [ ] **Step 1: `CookieConsent`** — fixed `bottom-6 inset-x-6 max-w-xl mx-auto rounded-[20px] bg-white dark:bg-surface shadow-lift border border-line p-6`; text `text-sm text-ink-muted`; buttons row (accept `Button default h-9`, decline `Button ghost h-9`).
- [ ] **Step 2: `ScrollToTop`** — `fixed bottom-6 end-6 size-11 rounded-full bg-ink text-bg shadow-lift` (inverts correctly in dark: `bg-surface text-ink border border-line`), `ArrowUp` icon; fade-in on scroll via framer-motion.
- [ ] **Step 3: `SpotlightCard`** — keep the component name/API, replace glow/spotlight CSS with plain `Card`-style surface (hover `shadow-lift transition-shadow duration-300`); grep all usages and confirm no visual neon remains.
- [ ] **Step 4: Sweep** — grep the whole `src/frontend` and `src/app/[locale]` for `neon|glass|primary/20|ff0050|00f2ea|blur-[120px]` and replace leftovers with token classes.
- [ ] **Step 5: Verify** — build/lint + visual sweep. Commit (if approved).

---

### Task 11: Admin Panel Restyle

**Files:**
- Modify: `src/app/admin/layout.tsx`, `src/app/admin/page.tsx`, `src/app/admin/login/page.tsx`, `src/frontend/components/admin/**` (class-level only — no logic changes).

- [ ] **Step 1: Admin shell** — sidebar `bg-white dark:bg-surface border-e border-line` (RTL mirrors), nav items `rounded-xl px-3 py-2 text-sm text-ink-muted hover:bg-bg hover:text-ink`, active `bg-surface text-ink font-medium`; top bar `h-14 border-b border-line bg-white/75 backdrop-blur`; canvas `bg-bg` with `p-8` content on `max-w-7xl`.
- [ ] **Step 2: Login** — centered `Card` `max-w-md rounded-[28px] shadow-lift p-10`: wordmark, `text-ink-muted` helper, input+button per Task 2.
- [ ] **Step 3: Manager components** — for each manager dialog/form/table: replace neon/glass classes with tokens (`bg-white dark:bg-surface`, `shadow-card`, `border-line` hairlines, `text-ink/text-ink-muted`, accent actions). Destructive actions keep `text-red-600 bg-red-50 dark:bg-red-950`. No behavior/prop changes — verify by diff review that only `className` strings changed.
- [ ] **Step 4: Verify** — build/lint; login flow works (wrong password error, rate-limit message styled); CRUD dialogs open correctly; light + dark both checked.
- [ ] **Step 5: Commit** (if approved): `feat(design): admin panel restyle`.

---

### Task 12: Three.js Removal *(GATED — explicit user approval RECEIVED 2026-11-05)*

**Deletion approval on record:** the user explicitly approved the full deletion list (files + 4 packages) on 2026-11-05 after being shown the classified list and the non-use evidence (grep showed `three`, `@react-three/fiber`, and `gsap` are referenced ONLY inside the two `3d/` files plus the layout import/render). Proceed without re-asking.

**Files (DELETE — approved):**
- Delete: `src/frontend/components/3d/ThreeBackground.tsx`, `src/frontend/components/3d/DynamicThreeBackground.tsx` (entire `src/frontend/components/3d/` directory)
- Modify: `src/app/[locale]/layout.tsx` (remove `<DynamicThreeBackground />` + import)
- Modify: `package.json` (remove `three`, `@react-three/fiber`, `gsap` **only if** grep confirms no other usage — `gsap` is used by ThreeBackground via ScrollTrigger; verify with grep before removing)

Evidence of non-use to present with the list: grep results showing the 3D components are referenced only in `[locale]/layout.tsx`; `three`/`@react-three/*` only in the deleted files; `gsap` usage map.

- [ ] **Step 1: Present the classified deletion list + evidence, wait for explicit user approval.**
- [ ] **Step 2 (after approval): delete files, remove imports, prune dependencies** — `wsl.exe -d Ubuntu -- bash -lc 'cd /mnt/h/projects/portfolio && npm uninstall three @react-three/fiber'` (add `gsap` only if unused elsewhere).
- [ ] **Step 3: Add hero gradient fallback** if layout loses its background (Task 5 §1 gradient already covers home; inner pages rely on clean bg).
- [ ] **Step 4: Verify** — build + lint pass, no `three` references remain (`grep -r "three\|@react-three\|gsap" src/` returns nothing relevant).
- [ ] **Step 5: Commit** (if approved): `chore(design): remove three.js backgrounds`.

---

### Task 13: OG Image + SEO Polish

**Files:**
- Modify: `src/app/api/og/route.tsx` (or `route.ts` — check actual filename)
- Modify: `src/frontend/components/ui/ImageZoomWrapper.tsx` only if styling touches lightbox.
- Modify: `next.config.ts` (CSP `frame-src` — see Step 2c)
- Modify: `src/app/sitemap.ts` + per-page `generateMetadata` canonical URLs (see Step 2d)
- Modify: `messages/en.json`, `messages/ar.json`, `messages/de.json` (privacy copy refinements — see Step 2e)

- [ ] **Step 1: OG image** — restyle to new identity: `#F5F5F7` background, `#1D1D1F` bold title, `#0071E3` accent rule/wordmark `.dev`; keep all route logic + size params.
- [ ] **Step 2: SEO audit** — confirm `generateMetadata`, JSON-LD (`Person`, `BlogPosting`, `CreativeWork`, `BreadcrumbList`), `sitemap.ts`, `robots.ts`, hreflang all untouched and passing build. `llms.txt` unchanged.
- [ ] **Step 2c: CSP `frame-src` (pre-existing site bug, found during the Task 3b review)** — `next.config.ts` sets `default-src 'none'` with NO `frame-src`/`child-src`, so every iframe is blocked, including the YouTube embeds the blog/project editors can produce (`sanitize.ts` allows `iframe`). Add `frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com` (and `https://player.vimeo.com` only if the repo actually supports Vimeo embeds — check before adding). Verify the CSP still has no `unsafe-eval`.
- [ ] **Step 2d: canonical/sitemap locale-prefix consistency (site-wide, inherited by every page)** — pages emit canonical `/{locale}/...` (e.g. `https://my.zanabili.dev/en/privacy`) while `localePrefix: 'as-needed'` serves English at `/privacy`; `sitemap.ts` likewise emits `/en/privacy`. Fix consistently across ALL public pages (not just the new one): canonical URLs and sitemap entries must match the URL actually served — English without the prefix, ar/de with it. Check `src/localization/routing.ts` before changing anything, and confirm no page emits a canonical that differs from its served URL.
- [ ] **Step 2e: privacy copy refinements (from the Task 3b review)** — (i) the YouTube bullet: state the CAPABILITY ("the article and project editor can embed YouTube videos; where one is embedded the request goes to YouTube, which may apply its own cookies and terms") rather than claiming published content contains them; (ii) the IP bullet: state that the IP is stored in the same contact record as the message (not only used transiently for rate limiting); (iii) the third-parties intro: MongoDB is self-hosted in this project's own compose stack, so don't frame it as an external service; (iv) translation polish: de "Farbschema/Erscheinungsbild" for theme, "Übermittlungen" for submissions; ar "المظهر" for theme. Apply the same refinements to en/ar/de.
- [ ] **Step 3: Verify** — build/lint; hit `/api/og?title=...` in dev and visually check; confirm a YouTube embed actually renders under the new CSP and that a canonical now matches the served URL. Commit (if approved).

---

### Task 14: Full QA Pass

- [ ] **Step 1: Build + lint** — `npm run build && npm run lint` via WSL; zero errors.
- [ ] **Step 2: Page matrix** — for each of home/about/services/projects/[slug]/blog/[slug]/admin/login: screenshot 1440px + 390px, light + dark. Compare against spec §5 expectations.
- [ ] **Step 3: RTL** — `/ar` on every page: navbar, timeline, alternating blocks, forms, footer mirrored correctly; no clipped text.
- [ ] **Step 4: Reduced motion** — emulate `prefers-reduced-motion: reduce`: no entrance animations, instant scroll.
- [ ] **Step 5: Functional smoke** — admin login, create/edit/delete one blog post, contact form submit (rate-limit message styled), theme toggle persists, locale switcher switches all three locales.
- [ ] **Step 6: Fix regressions found, re-verify, final commit** (if approved): `feat(design): apple-like redesign complete`.
