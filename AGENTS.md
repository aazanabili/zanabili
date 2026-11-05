# AGENTS.md

## Commands

```bash
npm run dev          # Dev server on port 80 (requires MongoDB running)
npm run build        # Production build (standalone output)
npm run start        # Start production server on port 80
npm run lint         # ESLint (Next.js core-web-vitals + typescript configs)
npm run translate:messages  # Auto-translate static UI strings (en/ar/de) via the configured AI provider
```

No test framework is configured. No typecheck script — rely on `npm run build` and IDE.

## Dev Setup (without Docker)

1. Start MongoDB separately (e.g. `docker compose up -d mongodb`)
2. Set `MONGODB_URI` in `.env` to point at your local MongoDB
3. `npm install && npm run dev`

## Architecture

- **Next.js 16 App Router** with `output: 'standalone'` for Docker.
- **Path alias**: `@/*` → `./src/*`
- **Three-layer source layout**:
  - `src/app/` — App Router pages and API routes
    - `[locale]/` — Public pages (en, ar, de), localized
    - `admin/` — Admin panel (NOT under `[locale]`, not localized)
    - `api/` — REST endpoints (og image, file serving)
  - `src/backend/` — Server-side logic
    - `actions/` — Next.js Server Actions (all mutations live here: CRUD, auth, AI, backup, contact)
    - `lib/` — DB connection, auth/session, rate-limiting, upload handling, translation-service
    - `models/` — Mongoose schemas (Project, Skill, BlogPost, Service, SiteConfig, ContactLog, Testimonial)
  - `src/frontend/` — Client-side code
    - `components/` — UI components (ui/, home/, admin/, blog/, about/, services/, motion/)
    - `lib/` — Utilities (cn, sanitize, validations)
- `src/proxy.ts` — Auth guard for `/admin/*` + next-intl routing for public routes
- `src/localization/` — next-intl config (routing, request, navigation)
- `messages/` — Translation JSON files (en.json, ar.json, de.json)

## Key Patterns

- **i18n**: 3 locales (en, ar, de). Static strings in `messages/{locale}.json`. Dynamic content stored as `{ en, ar, de }` sub-documents in MongoDB. Arabic has RTL support. Content fallback: if localized field is empty, falls back to English.
- **Auth**: Password-only admin login. JWT (HS256, 1-day) in HTTP-only `SameSite=Strict` cookie `admin_session`. Verified in `src/proxy.ts` middleware AND in each server action via `requireAuth()`. Uses `jose` library (not NextAuth). No hardcoded fallback passwords or secrets — `ADMIN_SECRET` and `ADMIN_PASSWORD` must be set or login is disabled.
- **Server Actions**: All mutations use `"use server"` actions in `src/backend/actions/`, not API routes. API routes exist only for OG images (`/api/og`) and file serving (`/api/uploads/[filename]`).
- **AI Translation**: An OpenAI-compatible AI provider (default: OpenCode Go) auto-translates content between locales when saving from admin. Fully manual config: `AI_PROVIDER_URL` (any `chat/completions` endpoint — Ollama, MiniMax, OpenRouter, ...; optional, defaults to `https://opencode.ai/zen/go/v1`), `AI_MODEL` (required), `AI_API_KEY` (optional for local providers like Ollama; `OPENCODE_API_KEY` also accepted). Translation is best-effort — failures don't block saving.
- **Rich text**: Blog posts use Tiptap editor (HTML output). Content is sanitized with DOMPurify (`isomorphic-dompurify`) both at storage time (in `site-config.ts`) and at render time (`sanitize.ts`).
- **Motion**: framer-motion only — there is no WebGL/3D layer. `Reveal` (`src/frontend/components/motion/Reveal.tsx`) fades and lifts content into view on scroll (opacity 0→1, y 24→0, 600ms, `cubic-bezier(0.22,1,0.36,1)`); `SectionHeader` (`src/frontend/components/ui/SectionHeader.tsx`) renders section headings. The home hero (`ScrollScene`) locks code lines in from the sides as you scroll; there is no video background. Public surfaces use the `glass` utility and CSS colour washes (`src/app/globals.css`). `prefers-reduced-motion` shows the finished code, with no fly-in.
- **shadcn/ui**: New York style, components in `src/frontend/components/ui/`.
- **Server action body limit**: 50MB (configured in next.config.ts for uploads).

## Input Validation

- **All CRUD actions use Zod schemas.** Every server action that accepts data validates it with a Zod schema before processing. Schemas are defined in the action file itself using `z.object()` with explicit max lengths, required fields, and format constraints.
- **Localized fields** use a shared pattern: `z.object({ en: z.string().max(N), ar: z.string().max(N).optional().default(""), de: z.string().max(N).optional().default("") })`. Named `LocalizedString` in each action file.
- **Contact form** has a dedicated Zod schema in `src/frontend/lib/validations/contact.ts` with min/max lengths.
- **Zod 4**: uses `error.issues` (not `error.errors`). ZodError catch blocks return `error.issues.map(e => e.message).join(", ")`.
- **Backup restore** validates backup structure with a Zod schema before processing. Restore is wrapped in a MongoDB transaction for atomicity.

## Security

- **Hardcoded secrets**: None. `ADMIN_SECRET` and `ADMIN_PASSWORD` must be set in `.env`. The app throws at startup if `ADMIN_SECRET` is missing or <32 chars.
- **Cookies**: `admin_session` is HTTP-only, `SameSite=Strict`, `Secure` in production.
- **Auth guards**: Every admin-only server action calls `await requireAuth()` at the top. `src/backend/actions/messages.ts` was previously unprotected — now guarded.
- **Rate limiting**: Login (5 attempts / 15 min) and contact form (3 submissions / 15 min) both rate-limited by IP. In-memory store (resets on restart). Contact form logs sender IP to DB.
- **XSS prevention**: DOMPurify sanitizes all HTML content (blog, about, site config) before storage and before rendering. CSP in `next.config.ts` restricts script sources.
- **CSRF protection**: `SameSite=Strict` on session cookie. Server Actions are POST-only.
- **CSP**: `script-src 'self' 'unsafe-inline'` (no `unsafe-eval`). `'unsafe-inline'` is needed for Next.js dev scripts. `localhost:8400` allowed for impeccable live mode.
- **Security headers**: HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, CSP. `poweredByHeader: false`.
- **Admin isolation**: `robots: { index: false, follow: false }` on admin layout + blocked in `robots.ts`.
- **Backup security**: Restore uses MongoDB transactions (atomic). docker-compose runs MongoDB as a **single-node replica set** (`rs0` + auto-generated keyfile) — transactions fail on standalone MongoDB. Backup JSON is validated with Zod before processing. Password hashes are included in exports — treat backup files as sensitive.

## SEO

- **Dynamic sitemap** (`sitemap.ts`): generates URLs for all locales × static routes + blog posts + projects. Revalidates every hour. Fallback to static routes when MongoDB unavailable.
- **robots.txt** (`robots.ts`): allows `/`, blocks `/admin` and `/api`. References sitemap.
- **Per-page metadata**: `generateMetadata()` on all pages (home, about, blog/[slug], projects/[slug], services) with unique titles, descriptions, OpenGraph, Twitter cards.
- **OG locale**: dynamic from current locale (en_US, ar_SA, de_DE) with `alternateLocale` array.
- **hreflang**: `alternates.languages` on blog/[slug] and projects/[slug] for en/ar/de.
- **JSON-LD**: `Person` on root layout, `BlogPosting` + `BreadcrumbList` on blog posts, `CreativeWork` + `BreadcrumbList` on projects.
- **Google site verification**: in root layout metadata.
- **llms.txt**: present at `public/llms.txt` for AI crawler visibility.

## Conventions

- `@typescript-eslint/no-explicit-any` is **off** — `any` is allowed.
- `@typescript-eslint/no-unused-vars` is **warn**.
- Tailwind CSS v4 (uses `@tailwindcss/postcss`, no `tailwind.config` file).
- Fonts: public stack is `-apple-system` / SF Pro (OS) → Inter (self-hosted) → `system-ui`; Arabic (`:lang(ar)`) puts IBM Plex Sans Arabic first. Admin keeps Geist + Geist Mono. No SF Pro files are shipped.
- Default theme: dark (public ThemeProvider `defaultTheme="dark"`, `enableSystem={false}`); light remains via the toggle. Glass tokens (`--glass-*` + `glass` utility) live in `src/app/globals.css` (see DESIGN.md).
- `DOMPurify` from `isomorphic-dompurify` (works on both server and client).
- `z` from `zod` v4 — use `error.issues` not `error.errors` for error messages.
- Mongoose models export both the model and its interface (e.g., `BlogPost` and `IBlogPost`).

## Build & Deploy

- **Docker is the primary deployment method**: `./deploy.sh` handles everything.
- Multi-stage Dockerfile: `base → deps (npm ci) → builder (npm run build) → runner (standalone)`.
- Build-time env placeholders are used (`MONGODB_URI`, `ADMIN_SECRET`) because some modules are evaluated at build time (sitemap, session). Real values injected at runtime via docker-compose.
- Exposed on port 80 internally; docker-compose maps to `APP_PORT` (default 3004).
- MongoDB data in named Docker volume; uploads in bind-mounted `./uploads/`.

## Lint

Run `npm run lint` before committing. No dedicated typecheck command — `npm run build` catches type errors.
