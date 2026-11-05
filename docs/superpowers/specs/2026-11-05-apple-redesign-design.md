# Zanabili.dev — Apple-Like Redesign: Design Spec

**Date:** 2026-11-05
**Status:** Approved (user-approved direction: Pure Apple minimal, full-site scope incl. admin, modern restructure, new visual identity, light default + optional dark mode)

## 1. Goals & Constraints

Redesign the entire site (public pages + admin panel) to the visual standard of apple.com / samsung.com: light, minimal, typography-forward, cinematic but calm motion. All existing functionality, i18n (en/ar/de with RTL), SEO, and data flows are preserved — this is a visual + information-architecture redesign, not a backend change.

Constraints:
- Keep the name **Zanabili.dev** (wordmark redesign only).
- Light mode is default; a fully-designed dark mode is optional via the existing ThemeToggle.
- No Three.js anywhere (removed entirely).
- All three locales must be styled equally, including Arabic RTL.
- No new backend features; no changes to Server Actions contracts.

## 2. Brand Identity

| Element | Spec |
|---|---|
| Name | `Zanabili.dev` — wordmark "Zanabili" heavy tight-tracking + `.dev` in muted gray |
| Logo | Monogram "Z", geometric, minimal (inline SVG, single color) |
| Background | `#FFFFFF` (light) / surfaces `#F5F5F7` |
| Ink | `#1D1D1F` (headings) / `#6E6E73` (secondary text) |
| Accent (light) | `#0071E3` — buttons and links ONLY, never decorative fills |
| Accent (dark) | `#0A84FF` (Apple dark-mode blue) |
| Dark bg / surface | `#000000` / `#1D1D1F` |
| Dark ink | `#F5F5F7` (headings) / `#A1A1AA` (secondary) |
| Borders | hairline `rgba(0,0,0,0.08)` light / `rgba(255,255,255,0.12)` dark |
| Latin font | **Inter** (weights 400/500/600/700/800), loaded via `next/font` |
| Arabic font | **IBM Plex Sans Arabic** (400/500/600/700), via `next/font` |
| Admin font | Geist (unchanged) |

Typography scale (fluid):
- Hero display: `clamp(3rem, 8vw, 6.5rem)`, weight 800, tracking `-0.03em`, line-height 1.05
- Section display: `clamp(2.25rem, 5vw, 4rem)`, weight 700, tracking `-0.02em`
- Heading: `clamp(1.5rem, 3vw, 2.25rem)`, weight 600
- Body: `1.0625rem–1.125rem`, line-height 1.7, color secondary ink
- Eyebrow: `0.8125rem`, weight 600, uppercase, tracking `0.08em`, accent color

## 3. Design Tokens (Tailwind v4 `@theme`)

- Radii: `12px / 20px / 28px / full` — cards are large-radius; pills for buttons/chips.
- Shadows (light): `0 1px 2px rgba(0,0,0,.04)`, `0 2px 8px rgba(0,0,0,.04)`, `0 12px 40px rgba(0,0,0,.06)` (cards/hero). No borders on cards — shadow + surface contrast only.
- Shadows (dark): `0 2px 8px rgba(0,0,0,.5)`.
- Section padding: `clamp(5rem, 12vw, 10rem)` vertical — whitespace is the hero.
- Content widths: narrow reading `42rem`, standard `72rem`, wide `80rem`.
- Motion: 200–600ms, easing `cubic-bezier(0.22, 1, 0.36, 1)`; scroll-reveal = fade + 24px rise, once; hero parallax subtle. All motion disabled under `prefers-reduced-motion`.
- Theme tokens via CSS variables + existing `next-themes` ThemeToggle (`.dark` variant preserved).

## 4. Shared Components

| Component | Spec |
|---|---|
| Navbar | Frosted white (`backdrop-blur-xl`, `bg-white/75`), 56–64px, hairline bottom border, sticky. Wordmark left (RTL-aware), links center/right, ThemeToggle + CTA right. Mobile: clean sheet menu. |
| Buttons | Pill (`rounded-full`). Primary: `#0071E3` bg, white text, hover darken. Secondary: `#F5F5F7` bg, ink text. Tertiary: accent text link with arrow. Focus ring: 4px soft accent outline. |
| Cards | White, `rounded-[28px]`, soft shadow, generous internal padding (28–40px). Hover: 2px rise + shadow deepen. |
| Section header | Eyebrow (accent) → display heading → optional gray subline. Left-aligned on content pages, centered on marketing sections. |
| Footer | Light `#F5F5F7` surface, wordmark + link columns + locale switcher + legal line. |
| Forms | Large inputs (`h-12`, `rounded-full`/`rounded-2xl`), gray surface fill, accent focus ring, inline validation. |
| shadcn/ui restyle | All primitives (dialog, tabs, badge, alert-dialog, dropdown, lightbox…) re-skinned to tokens: light surfaces, no neon, no dark glass. |

## 5. Page Structure (restructured)

### Home (`/`)
Cinematic Apple-style scroll story:
1. **Hero** — full-viewport, oversized display headline (from SiteConfig hero), one gray subline, one primary CTA + availability chip (small, pill, subtle green/amber dot). Soft radial light gradient background (CSS only).
2. **Trust bar** — huge numerals (14+ years, 98% satisfaction, configurable from admin `social_proof`) with tiny labels, hairline separators.
3. **Services** — 3–4 large product-style cards (icon in soft circle, title, one line, arrow link).
4. **Selected work** — 2–3 alternating full-width blocks (huge image left/right + title, one line, "View project →"). Fallback: 2-col large cards.
5. **Skills strip** — clean horizontal row/wrap of skill names (typographic, no bubbles).
6. **Testimonial** — ONE quote at display size, centered, attribution small. (Rotation optional, never a crowded carousel.)
7. **Latest posts** — 3 article cards (image, date, title, one line).
8. **Final CTA** — oversized headline + contact form (compact: name/email/message) + contact info card.

### About (`/about`)
- Hero: portrait + name + one-line role statement (huge type).
- Story: narrow reading column (max 42rem) paragraphs.
- Timeline: vertical career timeline, hairline + dots, minimal.
- Values/working method: 3-column icon-free cards.
- CTA to contact.

### Services (`/services`)
- Hero: display headline + subline.
- Catalog grid: large cards (2–3 col).
- Terms accordion: `TermsAccordion` restyled (plus/minus, hairline dividers).
- CTA.

### Projects (`/projects`)
- Hero + 2-column large card grid (image 16:10, title, one line, tags as pills).
- **Detail pages as case studies**: full-width hero image → meta strip (role/year/stack as pill labels) → narrative sections (The Challenge / The Approach / The Result) → image blocks → next-project footer nav.

### Blog (`/blog`)
- Hero + list: large horizontal article rows (image left 40%, text right) — editorial feel.
- **Post page**: reading-first — 42rem column, generous line-height, drop-size title, meta row (date · reading time), styled prose (`@tailwindcss/typography`), related posts at bottom.

### Contact (`/contact` area on home + `ContactInfoCard`)
- Covered by Home §8; standalone contact info card: email, WhatsApp, location, social links — typographic rows, no icon clutter (lucide icons at 20px, muted).

## 6. Admin Panel

Same tokens, light mode default (admin inherits theme): `#F5F5F7` canvas, white cards `rounded-[20px]`, soft shadows, Geist font kept, sidebar with hairline. Accent `#0071E3` for primary actions; destructive red kept. No functional changes — component-level re-skin only (buttons, dialogs, tables, forms, sidebar).

## 7. Technical Decisions

1. **Remove Three.js entirely** (`src/frontend/components/3d/`, `three`, `@react-three/*` deps) → CSS gradients + `framer-motion` reveals. *(Deletion requires the user's explicit approval per the standing deletion-approval rule — present the exact file/dependency list before removing.)*
2. **Add `framer-motion`** for entrance/scroll animations (small, tree-shaken); `next/font` for Inter + IBM Plex Sans Arabic.
3. **globals.css rewrite**: new `@theme` tokens; keep `.dark` variant support; keep existing utility contracts where cheap.
4. **i18n/RTL**: all layouts use logical properties (`ps-`/`pe-`/`ms-`/`me-`), tested in Arabic. Font stack: `Inter, IBM Plex Sans Arabic` merged per-locale via `next/font` CSS vars.
5. **SEO untouched**: metadata, JSON-LD, sitemap, hreflang, og-image generator keep working (og image restyled to new identity).
6. **Performance**: `next/image` everywhere, hero text SSR, fonts preloaded, LCP target < 2.5s, no client-side render blocking.

## 8. Verification

- `npm run build` + `npm run lint` pass.
- Visual QA per page: desktop (1440px), tablet (834px), mobile (390px), light + dark.
- RTL QA on Arabic locale (nav, timeline, alternating blocks, forms).
- `prefers-reduced-motion` check.
- Before/after screenshot comparison per page.

## 9. Acceptance Criteria

1. Every public page and admin renders with the new tokens — no neon, no dark-glass remnants (except dark-mode surfaces).
2. Light is default; dark mode fully styled; toggle persists.
3. Arabic RTL layout correct on all pages.
4. All existing features work (auth, CRUD, uploads, contact, blog, backups) — no behavior change.
5. Build and lint pass; Three.js removed cleanly (after explicit deletion approval).
