# AGENTS.md

## Commands

```bash
npm run dev          # Dev server on port 80 (requires MongoDB running)
npm run build        # Production build (standalone output)
npm run start        # Start production server on port 80
npm run lint         # ESLint (Next.js core-web-vitals + typescript configs)
npm run translate:messages  # Auto-translate static UI strings (en/ar/de) via Gemini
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
    - `api/` — REST endpoints (blog CRUD, file serving)
  - `src/backend/` — Server-side logic
    - `actions/` — Next.js Server Actions (most mutations live here, not API routes)
    - `lib/` — DB connection, auth/session, rate-limiting, upload handling
    - `models/` — Mongoose schemas (Project, Skill, BlogPost, Service, SiteConfig, ContactLog)
  - `src/frontend/` — Client-side code
    - `components/` — UI components (ui/, admin/, blog/, 3d/)
    - `lib/` — Utilities (cn, sanitize, validations)
- `src/middleware.ts` — Auth guard for `/admin/*` + next-intl routing for public routes
- `src/localization/` — next-intl config (routing, request, navigation)
- `messages/` — Translation JSON files (en.json, ar.json, de.json)

## Key Patterns

- **i18n**: 3 locales (en, ar, de). Static strings in `messages/{locale}.json`. Dynamic content stored as `{ en, ar, de }` sub-documents in MongoDB. Arabic has RTL support.
- **Auth**: Password-only admin login. JWT (HS256, 1-day) in HTTP-only cookie `admin_session`. Verified in middleware. Uses `jose` library (not NextAuth).
- **Server Actions**: Most CRUD operations use `"use server"` actions in `src/backend/actions/`, not API routes. Only blog and projects also have REST API routes under `src/app/api/`.
- **AI Translation**: Google Gemini auto-translates content between locales when saving from admin. Requires `GEMINI_API_KEY`.
- **Rich text**: Blog posts use Tiptap editor (HTML output). Content is sanitized with DOMPurify before rendering.
- **3D**: Three.js scenes via @react-three/fiber in `src/frontend/components/3d/`.
- **shadcn/ui**: New York style, components in `src/frontend/components/ui/`.
- **Server action body limit**: 50MB (configured in next.config.ts for uploads).

## Conventions

- `@typescript-eslint/no-explicit-any` is **off** — `any` is allowed.
- `@typescript-eslint/no-unused-vars` is **warn**.
- Tailwind CSS v4 (uses `@tailwindcss/postcss`, no `tailwind.config` file).
- Fonts: Cairo for public site, Geist for admin.
- Default theme: dark with neon cyan/pink palette.

## Build & Deploy

- **Docker is the primary deployment method**: `./deploy.sh` handles everything.
- Multi-stage Dockerfile: `base → deps (npm ci) → builder (npm run build) → runner (standalone)`.
- Build-time env placeholders are used (`MONGODB_URI`, `ADMIN_SECRET`) because some modules are evaluated at build time (sitemap, session). Real values injected at runtime via docker-compose.
- Exposed on port 80 internally; docker-compose maps to `APP_PORT` (default 3004).
- MongoDB data in named Docker volume; uploads in bind-mounted `./uploads/`.

## Lint

Run `npm run lint` before committing. No dedicated typecheck command — `npm run build` catches type errors.
