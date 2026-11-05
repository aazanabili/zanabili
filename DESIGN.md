---
name: Zanabili.dev Portfolio
description: Senior Full Stack Engineer portfolio — iOS glass, dark-first, typography-forward, one blue accent carrying the brand.
colors:
  accent: "#0071e3"
  accent-dark: "#0a84ff"
  bg-light: "#ffffff"
  surface-light: "#f5f5f7"
  ink-light: "#1d1d1f"
  ink-muted-light: "#6e6e73"
  line-light: "rgba(0, 0, 0, 0.08)"
  bg-dark: "#000000"
  surface-dark: "#1d1d1f"
  ink-dark: "#f5f5f7"
  ink-muted-dark: "#a1a1aa"
  line-dark: "rgba(255, 255, 255, 0.12)"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, SF Pro Text, Inter, system-ui, sans-serif"
    fontSize: "clamp(3rem, 8vw, 6.5rem)"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, SF Pro Text, Inter, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 4rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, SF Pro Text, Inter, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "normal"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, SF Pro Text, Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.75
    letterSpacing: "normal"
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, SF Pro Text, Inter, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0.08em"
rounded:
  none: "0px"
  sm: "8px"
  md: "12px"
  lg: "20px"
  xl: "28px"
  card: "28px"
  panel: "20px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
  3xl: "64px"
  4xl: "96px"
motion:
  duration-fast: "200ms"
  duration-base: "400ms"
  duration-reveal: "600ms"
  easing: "cubic-bezier(0.22, 1, 0.36, 1)"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
  chip-default:
    backgroundColor: "{colors.surface-light}"
    textColor: "{colors.ink-muted-light}"
    rounded: "{rounded.pill}"
  eyebrow:
    color: "{colors.accent}"
    textSize: "0.8125rem"
    textTransform: "uppercase"
---

# Design System: Zanabili.dev Portfolio

> Source of truth: the tokens in `src/app/globals.css`. If this document and
> `globals.css` disagree, `globals.css` wins.

## 1. Overview

**Creative North Star: "iOS Glass, Quiet Confidence"**

A quietly confident engineering portfolio with an iOS glass finish. Dark is the
default ground; soft colour washes give the glass something to refract. Content
still does the talking. A single blue accent (#0071e3 light / #0a84ff dark)
carries every interactive signal: CTAs, active states, focus rings, eyebrow
labels. Nothing else is allowed to be loud.

Motion is used to *sequence* content, never to decorate it. Sections arrive on
scroll through a single, consistent reveal (fade + 24px lift, 600ms). The home
hero keeps a glass editor whose lines fly in from the sides and lock into
place as you scroll. There is no video, no WebGL, no 3D canvas, no particle
field — depth comes from glass surfaces (backdrop-filter), soft shadows, and
radial gradient washes.

**Key Characteristics:**
- Dark-first: black is the default ground; light mode remains via the theme toggle
- Typography-first: SF Pro on Apple (OS), Inter elsewhere, IBM Plex Sans Arabic first under `:lang(ar)`
- One-accent discipline: the blue accent is used sparingly and means "interactive"
- Honest glass: frosted surfaces via the `glass` utility; solid `--surface` fallback when `backdrop-filter` is missing; text on glass must meet WCAG AA
- Motion with a purpose: reveals mark section boundaries; they never obscure content

## 2. Colors

The palette is defined as CSS custom properties in `src/app/globals.css` and
mapped into Tailwind through `@theme inline` (`--color-bg`, `--color-surface`,
`--color-ink`, `--color-ink-muted`, `--color-accent`, `--color-line`). The
`.dark` class flips the same variables, so every token below is one semantic
name with two values.

### Light (opt-in via toggle)

- **Background** (#ffffff): The ground. The page body, and the default reading surface.
- **Surface** (#f5f5f7): Cards, chips, table headers, muted fills. One step off the ground.
- **Ink** (#1d1d1f): Primary text and icons. Near-black with a touch of warmth — not pure #000000.
- **Ink Muted** (#6e6e73): Secondary text, captions, metadata, hero subtitles.
- **Accent** (#0071e3): The single brand accent — CTAs, active nav, focus rings, eyebrow labels, selection.
- **Line** (rgba(0,0,0,0.08)): Borders, dividers, input strokes.

### Dark (default)

- **Background** (#000000): True black ground.
- **Surface** (#1d1d1f): Cards and panels float one step above the ground.
- **Ink** (#f5f5f7): Primary text.
- **Ink Muted** (#a1a1aa): Secondary text.
- **Accent** (#0a84ff): The dark-mode counterpart of the light accent — brighter so it holds contrast on black.
- **Line** (rgba(255,255,255,0.12)): Borders and dividers.

### Named Rules
**The One Accent Rule.** The accent occupies ≤10% of any screen. It earns
attention by being rare, and it only ever marks something interactive. If you
reach for the accent to make something decorative pop, the hierarchy is wrong —
fix that instead.

**The Two-Grey Rule.** Depth on a page is built from at most three neutrals:
background, surface, ink. If a component needs a fourth neutral, it belongs to
the surface layer, not the palette.

## 3. Typography

**Public fonts:** System stack first (-apple-system, BlinkMacSystemFont,
"SF Pro Display", "SF Pro Text"), then Inter (Latin, weights 400–800,
self-hosted) and IBM Plex Sans Arabic (400/500/600/700, first under :lang(ar)).
Loaded in src/app/[locale]/layout.tsx as --font-inter / --font-plex-ar.
SF Pro files are never shipped (license).
**Admin fonts:** Geist + Geist Mono — loaded in `src/app/admin/layout.tsx`.
**Mono token:** `--font-mono` resolves to Geist Mono with a `ui-monospace` /
`SFMono-Regular` / `Menlo` fallback chain.

**Character:** Inter is a neutral, high-legibility grotesque — it disappears
into the content and lets structure do the talking. IBM Plex Sans Arabic
carries the same restraint in Arabic, so the RTL layout keeps the same
hierarchy as the Latin one. Hierarchy is expressed with weight and size, never
with color alone.

### Hierarchy (as shipped)
- **Display** (`clamp(3rem, 8vw, 6.5rem)`, 800, 1.05, tracking -0.03em): The hero headline. One per page.
- **Headline** (`clamp(2.25rem, 5vw, 4rem)`, 700, 1.1, tracking -0.02em): Section titles, rendered by `SectionHeader`.
- **Title** (600, 1.25rem): Card titles, list item headings, sub-section labels.
- **Body** (400, 1rem, 1.75): Running text. Max line length 65ch on prose pages (blog, about).
- **Label** (600, 0.8125rem, uppercase, tracking 0.08em): The `SectionHeader` eyebrow. One per section.

### Named Rules
**The Weight-Hierarchy Rule.** Bigger and heavier means more important. Never
tint a heading with the accent to add emphasis — the accent means "interactive",
not "important".

**The Eyebrow Rule.** An uppercase eyebrow labels a section. One per section,
never one per element.

## 4. Elevation

Depth combines a three-step shadow ladder with frosted glass. Shadow steps are `--shadow-soft`, `--shadow-card`, `--shadow-lift`. Glass is one reusable surface:
`--glass-bg`, `--glass-border`, `--glass-blur`, `--glass-shadow`, exposed as the
`glass` Tailwind utility. Where `backdrop-filter` is unsupported, `.glass` falls
back to solid `--surface`.

### Shadow Vocabulary
- **Soft** (`0 1px 2px rgba(0,0,0,0.04)`): Resting elevation — table headers, quiet cards.
- **Card** (`0 2px 8px rgba(0,0,0,0.04)`): The default card surface.
- **Lift** (`0 12px 40px rgba(0,0,0,0.06)`): Hover / elevated state — the "this responds to you" cue.
- **Dark variants** (`rgba(0,0,0,0.5)` / `0.55`): The same three steps on the black ground, where a 4% shadow would be invisible.

### Named Rules
**The Shadow-Ladder Rule.** Only the three defined steps exist. If a surface
needs a fourth, it needs a surface color instead of a shadow.

### Glass Vocabulary
- **Glass bg / border / blur / shadow**: themed tokens; dark glass is denser so body and muted text clear WCAG AA over the frosted panel.
- **Utility**: apply `className="glass"` (plus radius) on public navbar, cards, panels, chips, footer, dialogs. Admin stays solid.

### Named Rules (Glass)
**The Glass Rule.** Glass is allowed on public chrome and cards only — never as full-viewport wallpaper and never on admin. One utility, no one-off blur recipes.

**The Contrast-on-Glass Rule.** Body text on glass ≥ 4.5:1; large text ≥ 3:1. If a wash or blur drops below the floor, raise `--glass-bg` opacity — do not lighten the ink.

**The Fallback Rule.** `@supports not (backdrop-filter: blur(1px))` must paint solid `--surface`. Visual hierarchy survives without blur.

## 5. Motion

Motion is a system, not a set of one-off animations.

- **Reveal** (`src/frontend/components/motion/Reveal.tsx`): the scroll-reveal primitive. Fades from opacity 0 to 1 while lifting from `y: 24` to `y: 0`, over 600ms with `cubic-bezier(0.22,1,0.36,1)`. It triggers once per element, when the element enters the viewport (`margin: -10% 0px`).
- **SectionHeader** (`src/frontend/components/ui/SectionHeader.tsx`): the standard section header — accent eyebrow, headline, optional muted sub.
- **Component motion**: `framer-motion` also drives the navbar (active-link indicator), the scroll-to-top control, the SpotlightCard pointer gradient, and the lightbox.
- **Home scroll scene** (`src/frontend/components/home/ScrollScene.tsx`): a pinned viewport with no video. Code lines translate in from the viewport edges and clip-reveal into a glass `compose.ts` editor. Hero title, subtitle, and CTAs stay real text.
- **Reduced motion**: `prefers-reduced-motion: reduce` is honoured in `src/app/globals.css` (durations collapse; the code scene shows the finished snippet, no fly-in) and in `src/frontend/components/motion/reveal.css`.

### Named Rules
**The One-Reveal Rule.** Content enters the page through `Reveal` and nothing
else. A second entrance animation for the same content is a bug.

**The Reduced-Motion Rule.** Every animation has a non-animated equivalent.
If a reveal cannot be expressed as "already visible", it is not allowed.

## 6. Components

### Buttons
- **Shape:** `rounded-full` for primary CTAs; `rounded-md` (12px) for compact in-form actions.
- **Primary:** accent background, white text, medium/semibold weight.
- **Secondary:** transparent background, ink text, `border` stroke in the line color.
- **Focus:** accent ring, always visible via `outline-ring/50` + `focus-visible`.
- **Text selection:** accent background, white text.

### Chips / Badges
- **Shape:** `rounded-full`, `bg-surface`, small text in the muted ink.
- **Usage:** availability status, category markers, tech tags.

### Cards
- **Shape:** `rounded-card` (28px) for feature cards, `rounded-panel` (20px) for nested surfaces.
- **Background:** `bg-surface` in light mode, the dark surface token in dark mode.
- **Border:** one hairline in the line color.
- **Shadow:** `--shadow-card` at rest, `--shadow-lift` on hover.

### Inputs / Fields
- **Shape:** `rounded-md` (12px), line-color border, transparent background.
- **Placeholder / helper text:** muted ink.
- **Focus:** the border shifts to the accent.
- **Disabled:** reduced opacity, `cursor-not-allowed`.

### Navigation
- **Style:** Fixed at the top, translucent background with `backdrop-blur`, hairline bottom border.
- **Links:** muted ink at rest; the active link carries the accent plus an animated underline indicator.
- **CTA:** accent pill button on the right.

### Spotlight Cards (Signature)
- **Purpose:** Project and skill display cards with a pointer-tracked radial gradient overlay.
- **Interaction:** `framer-motion` motion values track the pointer and drive a radial gradient that follows the cursor in real time.
- **Content:** Icon or image, title, description, tech tags, action links.

## 7. Do's and Don'ts

### Do:
- **Do** lead with typography. Inter's weight range and scale carry the hierarchy.
- **Do** use the accent only for things that respond to a click: CTAs, active states, focus rings, eyebrows.
- **Do** keep surfaces on the grey ladder — background, surface, ink.
- **Do** maintain 4.5:1 contrast for body text and 3:1 for large text in both themes.
- **Do** use `rounded-full` for CTAs and chips, `rounded-panel`/`rounded-card` for surfaces, `rounded-md` for form elements.
- **Do** reveal content with `Reveal` and keep the 600ms / `cubic-bezier(0.22,1,0.36,1)` timing.
- **Do** provide a `prefers-reduced-motion` equivalent for every animation.
- **Do** put the most important information in the first 300px of every page.

### Don't:
- **Don't** reintroduce WebGL/3D. The background is CSS gradients — a radial wash, not a canvas.
- **Don't** use the accent as decoration, as a second brand voice, or as body text color.
- **Don't** use glass as full-viewport wallpaper or invent one-off blur recipes — use the glass utility (with solid --surface fallback).
- **Don't** use gradient text for emphasis; use weight and size.
- **Don't** add tiny uppercase tracked eyebrows to every element — one per section.
- **Don't** introduce a fourth neutral or a one-off shadow.
- **Don't** stack a hero gradient on top of another hero gradient; one wash per hero.
