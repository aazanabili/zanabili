# WP-E1-1 evidence (2026-11-05 Europe/Berlin)

## Screenshots
Real Chrome headless against Docker portfolio-app at http://127.0.0.1/ (glass CSS present in image).
- home-en-dark.png / home-en-light.png (ltr)
- home-ar-dark.png / home-ar-light.png (rtl)
- home-de-dark.png / home-de-light.png (ltr)
manifest.json records dir, htmlClass, h1 text.

## Contrast (WCAG AA body 4.5:1) — glass blended over page bg
- dark body on glass: 16.88 PASS
- dark muted on glass: 7.15 PASS
- light body on glass: 16.44 PASS
- light muted on glass: 4.95 PASS

## Build
npm run build: PASS (see WP-E1-1-build.log)
Full npm run lint: FAIL pre-existing outside scope (.probe*.cjs / .superpowers)
Scoped eslint on ThemeProvider + layout: see this session

## Notes
.glass utility shipped; component adoption is later WP (cards still 0 .glass matches on home — expected for E1-1).
No commit/push. No video (awaiting ADR-1 amendment).
