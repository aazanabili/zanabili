---
name: Zanabili.dev Portfolio
description: Senior Full Stack Engineer portfolio — dark, typography-forward, one neon accent carrying the brand.
colors:
  neon-cyan: "#00f2ea"
  neon-magenta: "#ff0050"
  near-black: "#050505"
  white: "#ffffff"
  glass-card: "rgba(255, 255, 255, 0.03)"
  glass-strong: "rgba(255, 255, 255, 0.05)"
  accent-glass: "rgba(255, 255, 255, 0.1)"
  border-glass: "rgba(255, 255, 255, 0.1)"
  muted-gray: "#a1a1aa"
  surface-dark: "#1a1a1a"
typography:
  display:
    fontFamily: "Cairo, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 3.75rem)"
    fontWeight: 900
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Cairo, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 3vw, 2.25rem)"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Cairo, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "normal"
  body:
    fontFamily: "Cairo, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.75
    letterSpacing: "normal"
  label:
    fontFamily: "Cairo, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "normal"
rounded:
  none: "0px"
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  3xl: "20px"
  4xl: "24px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
  3xl: "64px"
  4xl: "96px"
components:
  button-primary:
    backgroundColor: "{colors.neon-cyan}"
    textColor: "#000000"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    size: "36px"
  button-primary-hover:
    backgroundColor: "{colors.white}"
    textColor: "#000000"
    rounded: "{rounded.md}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.white}"
    rounded: "{rounded.md}"
  chip-default:
    backgroundColor: "{colors.neon-cyan}"
    textColor: "#000000"
    rounded: "{rounded.full}"
  chip-secondary:
    backgroundColor: "{colors.neon-magenta}"
    textColor: "{colors.white}"
    rounded: "{rounded.full}"
---

# Design System: Zanabili.dev Portfolio

## 1. Overview

**Creative North Star: "The Spec Sheet"**

A beautifully typeset engineering document brought to screen. The near-black background recalls a terminal or spec viewer; the single neon cyan accent cuts through like a cursor, never decorative. Typography carries the authority — Cairo's geometric precision at display weights, its warmth at reading sizes. Every pixel of spacing, every animation curve, every contrast decision signals the same thing: this person engineers at the level of craft where details aren't optional.

The system rejects the portfolio clichés: no gradient text, no glassmorphism as default wallpaper, no hero-metric SaaS grids, no bouncy emoji-laden playfulness. It is confident because it doesn't shout. The cyan accent appears on ≤10% of any screen — its rarity is the entire point. Cards float on atmospheric blur, not structural shadows; depth is felt, not diagrammed. The grid is as precise as a spec table, the rhythm as considered as code formatting.

**Key Characteristics:**
- Typography-first: Cairo drives personality at every size; the font, not color, is the differentiator
- One-accent discipline: neon cyan is used sparingly against near-black and glass surfaces
- Atmospheric depth: cards float on subtle backdrop-blur over a near-black ground
- Engineering in every detail: animation durations, easing curves, letter-spacing — all intentional
- Scannable surface, deep on click: the homepage says everything at a glance; every section invites a deeper page

## 2. Colors

The palette is built around a single assertion: most of the screen is near-black or glass, and the one color that breaks through is neon cyan. Everything else supports that relationship.

### Primary
- **Neon Cyan** (#00f2ea): The sole brand accent. Used for CTAs, active navigation indicators, focus rings, selection highlights, and the 3D wireframe core. Never at opacity <80% when it carries interaction meaning. Against near-black it reads as electric; against white (light mode) it reads as fresh. Its hex value is canonical; do not substitute or tint it.

### Secondary
- **Neon Magenta** (#ff0050): A counterweight accent for badges, destructive actions, and particle systems in the 3D background. Used at ~5% the frequency of cyan. Its role is contrast signage — "this is different from the primary thing" — not a second brand color.

### Neutral
- **Near-Black** (#050505): The ground. Background, sidebar, the dark that everything else floats above. Not #000000 — the slight lift to #050505 prevents true-black crush on OLED while reading as black in context.
- **White** (#ffffff): Foreground text, icons, labels. Full white against near-black yields ~21:1 contrast; the headroom allows size variation without contrast loss.
- **Glass Card** (rgba(255,255,255,0.03)): Card and popover backgrounds. Barely perceptible against near-black; enough to establish a surface above the ground.
- **Glass Strong** (rgba(255,255,255,0.05)): Sidebar accent backgrounds, hover states on glass surfaces.
- **Accent Glass** (rgba(255,255,255,0.1)): Hover backgrounds, accent surface fills. Subtle brightness lift without breaking the dark field.
- **Border Glass** (rgba(255,255,255,0.1)): Borders, input strokes, dividers. Visible enough to define edges; transparent enough to feel like glass, not wireframe.
- **Muted Gray** (#a1a1aa): Secondary text, descriptions, muted content. 5.2:1 against near-black — passes AA for body text at 1rem/400 weight. Used for supporting information, not primary content.
- **Surface Dark** (#1a1a1a): Muted background for table headers, code blocks, disabled states. Sits between near-black and glass card in the brightness hierarchy.

### Named Rules
**The One Accent Rule.** Neon cyan occupies ≤10% of any screen. It earns attention by being rare. If you find yourself reaching for it to make something pop, the layout or hierarchy is wrong — fix that instead.

**The Glass-Only Depth Rule.** Depth is created through backdrop-blur and transparency, never through structural box-shadow on cards. The ground is near-black; every surface above it is glass at increasing opacity. Shadows are reserved for state response (hover glow, focus ring, CTA elevation).

## 3. Typography

**Display Font:** Cairo (with system-ui, sans-serif fallback)
**Body Font:** Cairo (300, 400, 700, 900)
**Mono Font:** Geist Mono (for code blocks, logo, and admin only)

**Character:** Cairo is a geometric sans with Arabic DNA — sharp terminals and open counters at display sizes, warm and legible at body size. The single-family approach (no display/body pairing) creates typographic coherence; weight and size alone carry the hierarchy. The 900-weight display moments feel monumental without leaving the family. Geist Mono appears only in code contexts and the logo's `<>` wrappers, creating a deliberate code/natural-language boundary.

### Hierarchy
- **Display** (900, clamp(2.25rem, 5vw, 3.75rem), 1.1): Hero headlines and page titles. Black weight. Never centered except in the hero. Tight leading, tight tracking. `text-wrap: balance`. Maximum one per page.
- **Headline** (700, clamp(1.5rem, 3vw, 2.25rem), 1.25): Section headings. Bold weight, no uppercase. Sits above body with 1.5x body-line-height gap below. `text-wrap: balance`.
- **Title** (700, 1.25rem, 1.4): Card titles, list item headings, sub-section labels. Bold weight. The workhorse heading — appears most frequently.
- **Body** (400, 1rem, 1.75): All running text. Regular weight. Max line length 65ch on prose pages (blog, about). Line-height 1.75 gives comfortable reading rhythm. Small text (0.875rem) for card descriptions, metadata, secondary content.
- **Label** (600, 0.75rem, 1): Badges, chips, form labels, metadata tags. Semibold weight. No uppercase, no wide tracking.

### Named Rules
**The One-Family Rule.** All public-facing type is Cairo. No second sans-serif. No serif body. The variation within one family (300 → 900) provides more typographic range than a two-family pairing would, and the coherence is stronger for it.

**The Weight-Hierarchy Rule.** Hierarchy is expressed through weight and size, never through color alone. If a heading needs more presence, increase the weight; do not tint it cyan or gradient it.

## 4. Elevation

The system uses atmospheric glass layering, not structural shadow. The near-black ground (#050505) is the zero plane. Cards and surfaces float above it via `backdrop-blur-md` or `backdrop-blur-xl` on semi-transparent backgrounds (glass card: rgba(255,255,255,0.03)). The visual distance between ground and card is felt, not outlined. Hard box-shadows are prohibited on cards.

Shadows exist exclusively as state responses: a neon cyan glow (`0 0 15px rgba(0,242,234,0.5)`) on hovered CTAs, a ring on focused inputs, an elevated shadow on the primary button at rest. These are signals, not structure.

### Shadow Vocabulary
- **CTA rest** (`box-shadow: 0 0 15px rgba(0,242,234,0.5)`): The primary CTA button at rest. Subtle glow that intensifies on hover.
- **CTA hover** (`box-shadow: 0 0 25px rgba(0,242,234,0.8)`): Primary CTA on hover. The cyan intensifies and the glow radius expands.
- **Active tab indicator** (`box-shadow: 0 0 10px rgba(0,242,234,0.8)`): The animated underline on the active nav item. Glow reinforces the layoutId spring transition.
- **Card rest** (`box-shadow: 0 1px 2px rgba(0,0,0,0.05)`): Minimal ambient shadow, paired with the glass background for layering.
- **Card hover** (`box-shadow: 0 4px 6px rgba(0,0,0,0.1)`): Slight lift shadow on card hover, with border transition from border/50 to border/80.

### Named Rules
**The Signal-Only Shadow Rule.** Shadows signal state, not structure. A card at rest has no meaningful shadow — its glass surface distinguishes it from the ground. Shadows appear only as responses: hover, focus, active, elevated.

## 5. Components

### Buttons
- **Shape:** Rounded-md (6px) for standard buttons. Rounded-full (9999px) for the primary CTA in the navbar and hero.
- **Primary (default):** Neon cyan background (#00f2ea), black text (#000000), shadow-md (0 0 15px glow). Height 36px (default), 32px (sm), 44px (lg). Padding 8px 16px (default), 12px 32px (lg). Hover: brightness to 90%, shadow intensifies to glow. Active: scale(0.95). 200ms transition.
- **Secondary:** Neon magenta background (#ff0050), white text. Hover: opacity to 80%.
- **Outline:** Transparent background, border-input stroke, foreground text. Hover: bg-accent, border shifts to accent.
- **Ghost:** Transparent. Hover: bg-accent (rgba 0.1). No border, no shadow.
- **Focus:** All variants get `ring-ring/50` with 3px ring offset on focus-visible.

### Chips / Badges
- **Shape:** Rounded-full (9999px), padding 2.5px 10px, text-xs (0.75rem), font-semibold.
- **Default (primary):** Neon cyan background, black text. Used for technology tags, skill labels.
- **Secondary:** Neon magenta background, white text. Used for status indicators, category markers.
- **Outline:** Transparent background, foreground text, border. Used for filter pills.
- **Destructive:** Destructive red background, white text. Error states, delete confirmations.

### Cards
- **Corner Style:** Rounded-xl (12px).
- **Background:** Glass card (rgba 0.03) in dark mode; white (#ffffff) in light mode.
- **Border:** border/50 (rgba 0.05) at rest, border/80 (rgba 0.08) on hover.
- **Shadow:** shadow-sm at rest, shadow-md on hover. 300ms transition.
- **Internal Padding:** py-6 (24px) outer, px-6 (24px) content. Gap-6 between card sections.
- **Behavior:** Hover lifts subtly via border + shadow shift. The background does not change on hover.

### Inputs / Fields
- **Style:** Rounded-md (6px), height 40px, transparent background with border-input stroke. Dark mode adds a subtle `bg-input/30` fill.
- **Padding:** 4px 12px vertical, 12px horizontal.
- **Placeholder:** text-muted-foreground. Must pass 4.5:1 contrast against the background behind the input.
- **Focus:** Border shifts to ring color (neon cyan), 3px ring at 50% opacity.
- **Text Selection:** Neon cyan background, black text.
- **Error:** Border shifts to destructive, destructive ring at 20% opacity (dark: 40%).
- **Disabled:** 50% opacity, cursor not-allowed.
- **File input:** Inline flex, transparent background, medium-weight label.

### Navigation
- **Style:** Fixed position, top 0, z-50. 64px height (h-16). bg-background/80 with backdrop-blur-md. Bottom border: border/40.
- **Logo:** Monospace (Geist Mono), tracking-tighter, bold. Wrapped in `<>` angle brackets colored neon cyan. Hover: brackets transition to white, title stays white.
- **Desktop links:** 14px (text-sm), medium weight. Inactive: foreground/70 with hover to primary. Active: primary color with animated underline (layoutId "activeTab", spring transition). Underline is 2px with neon glow shadow.
- **CTA button:** Neon cyan bg, black text, rounded-full, bold, with glow shadow. Hover: bg shifts to white, shadow intensifies.
- **Mobile:** Hamburger toggle with animated X/Menu icon. Overlay slides from top (AnimatePresence, height animation). Links are full-width pills with active state: primary bg at 10%, left border (4px primary), inset glow shadow. Active indicator: small neon cyan dot with glow.

### Spotlight Cards (Signature)
- **Purpose:** Project and skill display cards with mouse-tracking radial gradient overlay.
- **Shape:** Rounded-xl or rounded-2xl. Glass background.
- **Interaction:** Framer Motion `onMouseMove` tracks pointer position, renders a radial gradient (transparent → primary/5) that follows the cursor. Spot moves in real-time, not lerped; creates a high-agency, responsive feel.
- **Gradient:** `radial-gradient(600px at {x}px {y}px, rgba(0,242,234,0.08), transparent 80%)`.
- **States:** Default (no spotlight), hover (spotlight visible + border intensifies), click (navigates).
- **Content:** Image top, title, description, tech badges, action links.

## 6. Do's and Don'ts

### Do:
- **Do** lead with typography. Cairo's weight range (300–900) is the primary differentiator. Rely on it before reaching for color.
- **Do** use neon cyan (#00f2ea) on ≤10% of any screen. CTAs, active states, focus rings, the 3D wireframe. Its rarity is its power.
- **Do** use backdrop-blur and glass transparency for cards and surfaces. Depth is atmospheric, not shadowed.
- **Do** maintain 4.5:1 contrast for body text, 3:1 for large text. White (#ffffff) on near-black (#050505) gives 21:1 headroom.
- **Do** use rounded-full for CTAs and badges. rounded-md for form elements. rounded-xl for cards. These three radii define the shape language.
- **Do** animate with spring physics (stiffness 100–380, damping 12–30) for layout transitions. Use 200ms ease-out for color/opacity changes.
- **Do** provide `@media (prefers-reduced-motion: reduce)` alternatives — instant transitions instead of spring animations, crossfade instead of scroll-driven reveals.
- **Do** put the most important information in the first 300px of every page. Depth is for the click-through, not the landing.

### Don't:
- **Don't** use gradient text (`background-clip: text` with gradient). Use weight, size, or the single solid accent color for emphasis.
- **Don't** apply glassmorphism as wallpaper. Glass surfaces serve specific UI roles (cards, nav, popovers). The ground is near-black, not blurred glass over near-black.
- **Don't** use border-left or border-right >1px as a colored accent stripe. Use full borders, background tints, or leading indicators.
- **Don't** deploy the hero-metric template (big number + small label + gradient accent). The Spec Sheet doesn't do SaaS clichés.
- **Don't** use identical card grids (icon + heading + text, repeated). Vary card content, shape, and density. A portfolio is not a pricing page.
- **Don't** add tiny uppercase tracked eyebrows ("ABOUT", "PROCESS") above every section. One deliberate brand kicker is voice; an eyebrow on every section is AI grammar.
- **Don't** use numbered section markers (01 / 02 / 03) unless the section IS a real sequence.
- **Don't** use the neon magenta (#ff0050) as a second brand voice. It is signage — error states, particle accents, destructive actions. Its frequency should be ~5% of cyan's.
