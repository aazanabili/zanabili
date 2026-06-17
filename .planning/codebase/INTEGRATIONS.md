# External Integrations

**Analysis Date:** 2026-06-17

## Data Storage

**Primary Database:**
- MongoDB 7 (via Docker: `mongo:7` image)
  - Connection: `MONGODB_URI` env var (defaults to `mongodb://<user>:<pass>@mongodb:27017/portfolio?authSource=admin` in Docker)
  - Client: Mongoose `^9.0.2` (`src/backend/lib/db.ts`)
  - TLS auto-enabled for `mongodb+srv://` URIs
  - Connection caching: global `mongoose` singleton across hot reloads
  - Collections (Mongoose models in `src/backend/models/`):
    - `BlogPost` (`IBlogPost`) - Blog articles with localized fields
    - `Project` (`IProject`) - Portfolio projects
    - `Skill` (`ISkill`) - Skills/categories
    - `Service` (`IService`) - Services offered
    - `ServiceCatalog` - Service catalog entries
    - `SiteConfig` - Key-value site configuration (including security section with `adminPasswordHash`, `lastPasswordReset`)
    - `ContactLog` - Contact form submissions (logs sender IP)
    - `Testimonial` - Client testimonials

**File Storage:**
- Local filesystem only - `uploads/` directory (bind-mounted in Docker, `UPLOAD_DIR` env var override)
  - Upload handling: `src/backend/lib/upload.ts`
  - Serving: `src/app/api/uploads/[filename]/route.ts`
  - Allowed types: JPG, PNG, WEBP, GIF, ICO (10MB max per file)
  - Files named: `{timestamp}-{sanitized_filename}`
  - Cache headers: `max-age=31536000, immutable`

**Caching:**
- None (no Redis, no server-side cache layer). Mongoose connection caching is the only caching mechanism.

## APIs & External Services

**AI Translation:**
- Google Gemini API (`@google/generative-ai` `^0.24.1`)
  - Model: `gemini-2.0-flash`
  - Auth: `GEMINI_API_KEY` env var (optional — best-effort, failures don't block save)
  - Implementation: `src/backend/lib/translation-service.ts`
  - Features: Text translation, HTML translation (preserving tags), object translation (for messages JSON), localized field auto-fill
  - Retry logic: up to 2 retries with word-count validation (50% threshold)
  - Chunking: 15,000 chars text / 20,000 chars HTML
  - Manual trigger: `npm run translate:messages` via `scripts/translate-messages.ts`

**Replicate:**
- `replicate` `^1.4.0` package installed but **not imported anywhere** in source code — unused dependency

**Email (SMTP):**
- `nodemailer` `^7.0.11` installed but **not imported** in any source file
- SMTP env vars configured in `docker-compose.yml` (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`) for future use
- No `sendMail`, `createTransport`, or email sending logic found in the codebase
- The contact form action (`src/backend/actions/contact.ts`) only saves to MongoDB — no email sending

**Google Site Verification:**
- File: `public/google0b0f0526349744b0.html` - Google Search Console domain verification

## Authentication & Identity

**Auth Provider:**
- Custom (no NextAuth, no OAuth, no Auth0)
- Implementation: `src/backend/lib/auth.ts` and `src/backend/lib/session.ts`
- Scheme: Password-only admin login
  - Password stored as bcrypt hash (cost 10) in MongoDB `SiteConfig` (`section: 'security'` → `content.adminPasswordHash`)
  - Fallback to `ADMIN_PASSWORD` env var if no hash in DB
  - Login rate-limited: 5 attempts / 15 min per IP (`rate-limiter-flexible`, in-memory)
- JWT: HS256 via `jose` library, signed with `ADMIN_SECRET` env var (≥16 chars)
  - 1-day expiry, HTTP-only cookie `admin_session`
  - `SameSite=Strict`, `Secure` in production
  - Session invalidation on password change (checks `lastPasswordReset` timestamp)
- Auth guard: `requireAuth()` in `src/backend/lib/auth.ts` called at top of every admin server action
- Middleware guard: `src/proxy.ts` checks `admin_session` cookie for `/admin/*` routes

## Monitoring & Observability

**Error Tracking:**
- None (no Sentry, no LogRocket, no external error monitoring)

**Logs:**
- `console.log`, `console.warn`, `console.error` throughout server actions and middleware
- `removeConsole: true` in production builds (`next.config.ts` compiler option) — removes `console.log` but retains `warn`/`error`
- Docker logs via `docker compose logs -f app`

**Telemetry:**
- `NEXT_TELEMETRY_DISABLED=1` set in Dockerfile (Next.js anonymous telemetry disabled)

**SEO/Performance Analysis:**
- `seo_analyzer_v2.py` - Python script using Google Lighthouse for local site analysis (not part of app runtime)

## CI/CD & Deployment

**Hosting:**
- Self-hosted (Docker Compose on a VPS)
- App port: 80 internal, mapped to `APP_PORT` (default 3004) externally
- Domain: `zanabili.dev`, `my.zanabili.dev`
- `allowedDevOrigins`: `my.zanabili.dev`, `zanabili.dev`, `*.zanabili.dev`, `72.61.80.152`

**CI Pipeline:**
- None detected (no GitHub Actions, no `.github/workflows/`)
- Deployment via `./deploy.sh` script
- Manual Docker build: `docker compose up -d --build`

## Environment Configuration

**Required env vars (app won't start without):**
- `MONGODB_URI` - MongoDB connection string
- `ADMIN_SECRET` - JWT signing key (≥16 chars)
- `ADMIN_PASSWORD` - Fallback admin password (required until password is set in DB via admin panel)

**Optional env vars:**
- `ADMIN_EMAIL` - Admin email address
- `GEMINI_API_KEY` - Google Gemini API key for AI translation
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` - Email configuration (not currently used)
- `NEXT_PUBLIC_BASE_URL` - Public base URL (defaults to `http://localhost`)
- `UPLOAD_DIR` - Custom uploads directory path (defaults to `<cwd>/uploads`)
- `APP_PORT` - External port mapping in docker-compose (defaults to `3004`)
- `MONGO_USERNAME`, `MONGO_PASSWORD` - MongoDB root credentials in docker-compose

**Secrets location:**
- `.env` file (not committed, ignored via `.gitignore`)
- Injected into Docker container via `docker-compose.yml` `environment` block

## Webhooks & Callbacks

**Incoming:**
- None

**Outgoing:**
- None

## External Assets (CDN/Fonts)

**Fonts:**
- Cairo (Google Fonts) - 300/400/700/900 weights for public site (Arabic-compatible)
- Geist + Geist Mono (Google Fonts) - Admin panel
- Loaded via Next.js `next/font/google` in `src/app/layout.tsx`

**Static Assets:**
- All static assets in `public/` directory (SVGs, `llms.txt`, verification file)
- No external CDN for static assets; served directly by Next.js

---

*Integration audit: 2026-06-17*
