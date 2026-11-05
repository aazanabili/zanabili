# WP-E1-1 - Glass tokens, dark default, font stack, design docs

- Owner: Cross Platform UI
- Epic: E1 (ARCHITECTURE_LOCK.md, STATUS: LOCKED)
- Depends on: nothing. Blocks: WP-E1-2, WP-E1-3.
- Baseline: git 7cc5c1b

## File scope (only these)
- src/app/globals.css
- src/app/[locale]/layout.tsx and the public ThemeProvider component it uses
- DESIGN.md, AGENTS.md (font + motion + design sections only)

## Acceptance criteria
1. Glass tokens for dark and light: --glass-bg, --glass-border, --glass-blur, --glass-shadow, plus one reusable `glass` utility (Tailwind v4 @utility) with an `@supports not (backdrop-filter: blur(1px))` solid-surface fallback.
2. Dark palette refreshed for iOS look (accent #0a84ff in dark, #0071e3 in light) with soft radial colour washes on the dark ground; all existing token names keep working (no consumer breakage).
3. Public ThemeProvider defaultTheme="dark", enableSystem={false} kept; toggle still switches; no hydration warnings; admin ThemeProvider untouched.
4. Font stack per ADR-4: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", Inter (existing next/font variable), system-ui, sans-serif; :lang(ar) puts IBM Plex Sans Arabic first. No new font files, no remote fonts.
5. DESIGN.md North Star updated ("iOS Glass, Quiet Confidence"), the "never glassmorphism" rule replaced by the glass rules (where glass is allowed, contrast floor, fallback); AGENTS.md font/motion lines made truthful.
6. Text on glass meets WCAG AA in both themes (report measured ratios for body text and muted text on glass).

## Required checks (report actual outcomes)
- npm run build (exit 0), npm run lint (0 errors), i18n parity unchanged, render en/ar/de home in a real browser in dark + light, screenshot evidence.

## Rules
- No new dependencies, no CSP/next.config changes, no admin changes, no commits/pushes without explicit user OK; preserve others' work; Strict Final Report (KERNEL §9) at the end.
- Budget: max 3 repair cycles per failure signature.
