# Changelog

All notable changes to this project are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/).

## [0.2.0] — 2026-06-16

### Security

#### Added
- **CSRF protection**: `SameSite=Strict` on `admin_session` cookie.
- **Zod input validation** on all CRUD actions (blog, projects, skills, services, testimonials, site-config).
- **Zod validation** on backup restore — JSON structure verified before processing.
- **MongoDB transactions** for backup restore — atomic, prevents partial data loss.
- **Rate limiting** on contact form (3 submissions / 15 min per IP).
- **Contact form IP logging** — sender IP stored in `ContactLog` for spam detection.
- **Site config section validation** — `about`, `hero`, `contact` sections now validated with Zod schemas.
- `SECURITY.md` — vulnerability reporting policy and security architecture documentation.

#### Changed
- **JWT secret**: removed hardcoded `'your-fallback-secret-key-change-this'` fallback. App validates `ADMIN_SECRET >= 32` chars at runtime.
- **Admin password**: removed hardcoded `"admin123"` fallback. Login disabled if `ADMIN_PASSWORD` not set.
- **CSP**: removed `'unsafe-eval'` from `script-src`. Kept `'unsafe-inline'` for Next.js compatibility.
- **Sanitizer**: replaced broken regex XSS filter with full `DOMPurify.sanitize()` with explicit tag/attribute allow lists.
- **AI translation logging**: `console.log` now logs char counts only, not actual translated content.
- **Auth error handling**: `verifySession()` now logs auth failures without exposing session internals.

#### Fixed
- **`messages.ts` auth bypass**: `toggleReadStatus` and `deleteMessage` were completely unprotected. Added `requireAuth()`.
- **`getMessages` auth bypass**: also unauthenticated. Added `requireAuth()`.

### SEO

#### Added
- **Dynamic OG locale**: root layout now sets `og:locale` from current locale (`en_US`, `ar_SA`, `de_DE`) instead of hardcoded `en_US`.
- **OG locale alternates**: `alternateLocale` array with the other 2 locales on every page.
- **BreadcrumbList JSON-LD**: on blog posts (`/[locale]/blog/[slug]`) and projects (`/[locale]/projects/[slug]`).

#### Changed
- **Sitemap**: removed deprecated `<priority>` and `<changefreq>` fields (ignored by Google).

### Documentation

#### Added
- `PRODUCT.md` — strategic product context (register, users, brand personality, design principles).
- `DESIGN.md` — visual design system with creative north star "The Spec Sheet", color palette, typography hierarchy, component specs, and named rules.
- `.impeccable/design.json` — machine-readable design tokens for live design panel.
- `CHANGELOG.md` — this file.

#### Changed
- `AGENTS.md` — reorganized with security, SEO, input validation sections; updated auth flow; corrected middleware file reference (`src/proxy.ts`).
- `prd.md` — updated to v0.2.0; revised security section; added input validation section (10); updated authentication flow.
- `README.md` — updated security feature list and env var requirements.

## [0.1.0] — 2026-04-03

### Initial Release

- Next.js 16 App Router with standalone output for Docker.
- Public portfolio: homepage, about, blog, projects, services.
- Admin dashboard: 7 tabs (messages, skills, projects, services, blog, about, settings).
- i18n: English, Arabic (RTL), German via next-intl.
- JWT auth with jose (HS256, HTTP-only cookie).
- AI translation via Google Gemini.
- 3D Three.js backgrounds and hero elements.
- Tiptap rich text editor for blog posts.
- Rate limiting on login (5 attempts / 15 min).
- DOMPurify HTML sanitization.
- Security headers: HSTS, CSP, X-Frame-Options, etc.
- Docker deployment with docker-compose (app + MongoDB).
- Dynamic sitemap and robots.txt.
- JSON-LD structured data (Person schema).
