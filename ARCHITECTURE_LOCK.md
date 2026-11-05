# ARCHITECTURE LOCK - Zanabili.dev Portfolio / Epic: Glass + Scroll Scene

> Gate between phases. `STATUS: DRAFT` = spec only (no feature code). `STATUS: LOCKED` = builders may start.
> Only architect-orchestrator changes STATUS, and only with explicit user approval.

## STATUS: LOCKED

- Last updated: 2026-11-05T21:11+01:00
- Approved by: Abdullatif Zanabili (explicit approval in team chat)
- Baseline: git `7cc5c1b` (clean tree)

## 1. Scope & Invariants

Epic E1 "iOS glass redesign with scroll-driven full-stack scene" on the PUBLIC site (`src/app/[locale]/*`). Admin (`src/app/admin`) is out of scope and keeps its current look.

User decisions (2026-11-05):
1. Code-driven animated scene, scrubbed by scroll (no video file).
2. The scene REPLACES the current hero on the home page.
3. Glass styling applies to the whole public site.
4. Dark becomes the default theme (light stays available via the toggle).
5. Fonts: system SF Pro on Apple devices, Inter fallback elsewhere, IBM Plex Sans Arabic for Arabic.

Invariants (must never break):
- I1 Hero content stays real, SSR-rendered, visible text: h1 title, subtitle, availability chip, CTAs (incl. WhatsApp) - identical data sources and fallbacks as today (DB localized -> DB en -> i18n file). Not hidden behind opacity:0 before JS.
- I2 Three locales en/ar/de with i18n key parity; Arabic RTL mirrors the scene correctly.
- I3 `prefers-reduced-motion`: no scroll-scrub; a static, complete final composition is shown.
- I4 Every text on glass meets WCAG AA contrast (4.5:1 body, 3:1 large) in dark and light; visible focus rings.
- I5 Glass degrades gracefully: `@supports not (backdrop-filter)` -> solid surface token.
- I6 No new runtime dependencies; animation uses existing framer-motion only. No WebGL/canvas/Three.js/GSAP.
- I7 Security headers/CSP unchanged; no third-party scripts, fonts, or CDNs. Privacy copy stays true (fonts served locally or from the OS).
- I8 Performance: LCP element is the hero h1 text; scene animates transform/opacity only; no layout thrash; CLS < 0.1 target.
- No money, auth, tenancy, or data-model changes in this epic.

## 2. A1 Security Profile (scoped to this epic)

- Platforms: evergreen Chrome/Edge/Firefox/Safari, iOS Safari 16+, Android Chrome.
- Trust boundaries: unchanged. Scene is static client UI; hero text comes from existing sanitized SiteConfig.
- Threats in scope: XSS via hero text (keep React text rendering, no innerHTML), supply chain (no new deps), CSP regressions.
- RPO/RTO: N/A (no data changes). Rollback = revert the epic commits.

## 3. Contracts

- No API/DB/schema changes. `HeroHeader` props contract (`title`, `subtitle`, `availabilityStatus`, `whatsappUrl`) is preserved by the new scene component.
- New i18n keys under `HomePage.scene.*` in en/ar/de (layer labels: Interface, API, Database, Deploy, etc.).

## 4. Data & Storage

N/A - no storage changes. MongoDB stays as-is (project-level stack, documented in AGENTS.md).

## 5. ADRs

| # | Decision | Rejected alternatives | Reason | Status |
|---|---|---|---|---|
| 1 | Scroll scene = sticky pinned section (~300vh desktop, ~200vh mobile) driven by framer-motion `useScroll`/`useTransform`, built from DOM + inline SVG: a glass iPhone frame where full-stack layers assemble in order (UI -> API -> Database -> Deploy), ending on the CTA | Pre-rendered video scrub; image sequence on canvas; Three.js/GSAP | Crisp at any DPI, translatable/RTL, zero new deps, smallest payload, matches the earlier decision to drop WebGL | Accepted |
| 2 | Glass tokens in `globals.css` (`--glass-bg`, `--glass-border`, `--glass-blur`, `--glass-shadow`) + one `glass` utility; applied to navbar, cards, panels, chips, footer, dialogs on the public site | Ad-hoc per-component blur; glass on admin too | One source of truth, consistent iOS look, admin stays functional | Accepted |
| 3 | Dark default: public ThemeProvider `defaultTheme="dark"`, `enableSystem={false}` unchanged; dark ground gets soft colour washes so glass has something to refract | Follow system; light default | User decision; glass reads best on dark | Accepted |
| 4 | Font stack: `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", var(--font-inter), system-ui, sans-serif`; Arabic: `var(--font-plex-arabic)` first under `:lang(ar)`. No SF font files shipped | Self-hosting SF Pro (license forbids); Google Fonts CDN (privacy/CSP) | Legal, private, real SF on Apple devices | Accepted |
| 5 | Amend DESIGN.md: drop "never glassmorphism" rule; new North Star "iOS Glass, Quiet Confidence"; one blue accent rule kept (`#0a84ff` in dark) | Keep old rule | Required by user decisions; keeps the doc truthful | Accepted |
| 6 | Package manager stays npm (existing package-lock.json); kernel pnpm default overridden by project | Migrate to pnpm | Out of scope; no deps added | Accepted |

## 6. Work Packages (Phase 2, dependency order)

- WP-E1-1 (Cross Platform UI): tokens + dark default + font stack + DESIGN.md/AGENTS.md amendment. Files: `src/app/globals.css`, `src/app/[locale]/layout.tsx`, theme provider, `DESIGN.md`, `AGENTS.md`.
- WP-E1-2 (Cross Platform UI, after 1): `src/frontend/components/home/ScrollScene/*` replacing the hero in `src/app/[locale]/page.tsx`; i18n keys in `messages/*.json`. HeroHeader retired only when nothing imports it.
- WP-E1-3 (Cross Platform UI, after 1, parallel with 2): glass applied across public components (Navbar, Footer, cards, SectionHeader surfaces, CookieConsent, services/projects/blog/about).
- WP-E1-4 (MCP SEO GEO Agent, after 2): verify metadata/JSON-LD unaffected, h1 still single per page, measure real CWV (LCP/INP/CLS) before vs after.
- Gates: QA Test Assurance (build, lint, i18n parity, 3-locale render, RTL, reduced-motion, contrast, CWV) -> SecOps Auditor (CSP/headers unchanged, no new deps, no innerHTML) -> release handoff.

Known limitation: the repo has no test framework; QA needs an isolated browser-automation prerequisite (requested separately, not added to project deps).

## 7. Lock Log

```
STATUS: LOCKED
approved_by: Abdullatif Zanabili
approved_at: 2026-11-05T21:11:00+01:00
notes: Phase 2 scope = Epic E1 (WP-E1-1..4) exactly as in sections 1-6. Public site only; admin, backend, data model, deps, CSP out of scope.
```

### Amendment (user override, 2026-11-05)

The user first asked for a Grok Imagine scroll-scrubbed clip, then explicitly removed the moving background. The hero keeps the glass editor only: code lines fly in from the viewport edges and lock into place. No video file, no `media-src` change, no new runtime dependency. Reduced motion shows the finished snippet. Hero text remains SSR.
