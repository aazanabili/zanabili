<!-- refreshed: 2026-06-17 -->
# Architecture

**Analysis Date:** 2026-06-17

## System Overview

```text
┌──────────────────────────────────────────────────────────────────────────┐
│                         src/proxy.ts (Middleware)                        │
│                  Auth guard for /admin + i18n routing                     │
└──────────┬──────────────────────────────────────┬────────────────────────┘
           │ /admin/*                             │ /*
           ▼                                      ▼
┌──────────────────────────┐    ┌──────────────────────────────────────────┐
│    Admin Layout + Pages  │    │     Public Pages (src/app/[locale]/)      │
│   `src/app/admin/`       │    │  `src/app/[locale]/`                      │
│   Geist font, no i18n    │    │  Cairo font, dark theme, RTL support      │
└──────────┬───────────────┘    └──────────────┬───────────────────────────┘
           │                                   │
           ▼                                   ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                     Server Actions (src/backend/actions/)                 │
│   "use server" — auth.ts, blog.ts, projects.ts, contact.ts, backup.ts,  │
│   home.ts, ai.ts, skills.ts, services.ts, site-config.ts, messages.ts,  │
│   testimonials.ts, media.ts, service-catalog.ts                          │
└──────────┬──────────────────────────┬────────────────────────────────────┘
           │                          │
           ▼                          ▼
┌──────────────────────┐   ┌──────────────────────────────────────────────┐
│  Mongoose Models      │   │  Backend Lib (src/backend/lib/)               │
│  `src/backend/models/`│   │  db.ts, auth.ts, session.ts, rate-limit.ts,  │
│  8 schemas            │   │  upload.ts, translation-service.ts           │
└──────────┬────────────┘   └──────────────────────────────────────────────┘
           │
           ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                           MongoDB                                        │
│                   (Docker: mongo:7, volume persisted)                     │
└──────────────────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Proxy Middleware | Auth guard for `/admin`, i18n routing for public routes | `src/proxy.ts` |
| Public Layout | Theme provider, 3D background, JSON-LD, fonts, RTL | `src/app/[locale]/layout.tsx` |
| Admin Layout | Separate HTML shell with Geist fonts, no i18n | `src/app/admin/layout.tsx` |
| Admin Dashboard | Server component that fetches all data for the admin panel | `src/app/admin/page.tsx` |
| Login Page | Client-side login form invoking `loginAdmin` server action | `src/app/admin/login/page.tsx` |
| Home Page | Public landing with hero, skills grid, services teaser, contact | `src/app/[locale]/page.tsx` |
| Blog Pages | Blog listing (`page.tsx`) and post detail (`[slug]/page.tsx`) | `src/app/[locale]/blog/` |
| Project Pages | Project listing and detail with OG images and hreflang | `src/app/[locale]/projects/` |
| Services Page | Service catalog with pricing, terms accordion | `src/app/[locale]/services/page.tsx` |
| OG Image API | Edge-runtime dynamic OpenGraph image generation | `src/app/api/og/route.tsx` |
| Uploads API | Serves uploaded media files from disk | `src/app/api/uploads/[filename]/route.ts` |
| Sitemap | Dynamic XML sitemap with all locales, posts, and projects | `src/app/sitemap.ts` |
| Robots | Blocks `/admin` and `/api`, allows everything else | `src/app/robots.ts` |
| Server Actions | All mutations: CRUD, auth, AI translation, backup, contact | `src/backend/actions/*.ts` |
| DB Connection | Singleton Mongoose connection with hot-reload cache | `src/backend/lib/db.ts` |
| Auth/Session | Password hashing (bcryptjs), JWT creation/verification (jose) | `src/backend/lib/auth.ts`, `session.ts` |
| Rate Limiting | In-memory rate limiter for login and contact form | `src/backend/lib/rate-limit.ts` |
| Translation Service | Google Gemini auto-translation between en/ar/de | `src/backend/lib/translation-service.ts` |
| Upload Handler | File save to `./uploads/` with unique filenames | `src/backend/lib/upload.ts` |
| Mongoose Models | MongoDB schemas with localized sub-documents | `src/backend/models/*.ts` |
| Frontend Components | All client-side UI: 3D, admin, blog, shadcn/ui, etc. | `src/frontend/components/` |
| Sanitize Utility | DOMPurify wrapper for HTML content sanitization | `src/frontend/lib/sanitize.ts` |
| Validation Schemas | Zod schemas for contact form and shared patterns | `src/frontend/lib/validations/` |
| i18n Config | next-intl routing, request, and navigation setup | `src/localization/` |

## Pattern Overview

**Overall:** Next.js App Router with Server Actions

**Key Characteristics:**
- **Server Actions as the sole mutation API** — No REST endpoints for CRUD. All mutations (create, update, delete) happen through `"use server"` actions imported directly by client components.
- **API Routes for non-CRUD concerns only** — OG image generation (`api/og`) and file serving (`api/uploads`).
- **Three-layer source separation** — `src/app/` (routes), `src/backend/` (server-only logic), `src/frontend/` (client-only code).
- **Dual-layout architecture** — Separate root layouts for public (`[locale]/layout.tsx` with Cairo + 3D background) and admin (`admin/layout.tsx` with Geist + system theme).
- **Localized content at two levels** — Static UI strings in `messages/{locale}.json` via next-intl; dynamic content stored as `{ en, ar, de }` sub-documents in MongoDB.
- **Content fallback chain** — Always: localized value → English fallback → hardcoded default (e.g., "Zanabili.dev").

## Layers

**Presentation Layer (src/app/):**
- Purpose: Next.js App Router pages, layouts, API routes, SEO files
- Location: `src/app/`
- Contains: Page components, layouts, API route handlers, robots.ts, sitemap.ts, globals.css
- Depends on: `src/backend/actions/`, `src/frontend/components/`, `src/localization/`
- Used by: End users (browser requests)

**Business Logic Layer (src/backend/):**
- Purpose: Server-side data operations, authentication, AI translation, file handling
- Location: `src/backend/`
- Contains: Server actions (`actions/`), infrastructure utilities (`lib/`), Mongoose models (`models/`)
- Depends on: Next.js, Mongoose, jose, Google Generative AI, bcryptjs
- Used by: `src/app/` pages and `src/frontend/components/` (via server action imports)

**Presentation Components Layer (src/frontend/):**
- Purpose: Client-side React components, UI primitives, form logic, validation schemas
- Location: `src/frontend/`
- Contains: UI components (`components/`), utility functions (`lib/`), icon constants (`constants/`)
- Depends on: `src/backend/actions/` (imported in client components), shadcn/ui, framer-motion, react-hook-form, @react-three/fiber
- Used by: `src/app/` pages (rendered as children/props)

**Localization Layer (src/localization/):**
- Purpose: next-intl configuration for 3-locale routing, message loading, navigation helpers
- Location: `src/localization/`
- Contains: `routing.ts` (locale definition), `request.ts` (message loader), `navigation.ts` (typed Link/useRouter)
- Depends on: `next-intl`, `messages/` directory
- Used by: `src/proxy.ts`, all `[locale]` pages

## Data Flow

### Primary Request Path (Public Page)

1. **Request enters** → `src/proxy.ts` checks: not `/admin` → delegates to next-intl middleware (`src/localization/routing.ts`)
2. **Locale determined** → `src/localization/request.ts` loads correct `messages/{locale}.json`
3. **Layout renders** → `src/app/[locale]/layout.tsx` wraps page in `NextIntlClientProvider`, `ThemeProvider`, `DynamicThreeBackground`
4. **Page fetches data** → Server component calls server actions (e.g., `getPublicData()`, `getSiteConfig()`)
5. **Server action connects to DB** → `src/backend/actions/home.ts` calls `dbConnect()` from `src/backend/lib/db.ts`
6. **Mongoose query** → Fetches from MongoDB via lean queries, serializes via `JSON.parse(JSON.stringify())`
7. **Data returned to page** → Plain objects (no Mongoose documents cross the server/client boundary)
8. **Client components hydrate** → `"use client"` components receive data as props and render interactive UI

### Mutation Path (Admin CRUD)

1. **Admin page loads** → `src/app/admin/page.tsx` (server) fetches all data via server actions, passes to `AdminDashboardClient`
2. **Client component renders** → `AdminDashboardClient` ("use client") maintains state via `useState`
3. **User submits form** → Form action calls a server action (e.g., `createPost(formData)`)
4. **Server action authenticates** → `requireAuth()` verifies JWT from `admin_session` cookie in `src/backend/lib/auth.ts`
5. **Validates with Zod** → Input parsed against a Zod schema defined in the action file
6. **AI translation** → `translateLocalizedField()` fills empty ar/de fields via Google Gemini
7. **Sanitizes HTML** → DOMPurify cleans rich text content before storage
8. **Persists to MongoDB** → Mongoose model creates/updates document
9. **Revalidates cache** → `revalidatePath()` triggers Next.js to re-render affected pages
10. **Returns result** → `{ success: true }` or `{ success: false, error: "..." }`

### Auth Flow

1. **Login** → `src/app/admin/login/page.tsx` submits form → `loginAdmin()` in `src/backend/actions/auth.ts`
2. **Rate limit check** → `src/backend/lib/rate-limit.ts` checks IP (5 attempts / 15 min)
3. **Password verification** → Checks hashed password in `SiteConfig(section: 'security')` DB, falls back to `ADMIN_PASSWORD` env var
4. **JWT issued** → `encrypt()` creates HS256 JWT with 1-day expiry via `jose` library in `src/backend/lib/session.ts`
5. **Cookie set** → HTTP-only, `SameSite=Strict`, `Secure` in production, `maxAge: 1 day`
6. **Subsequent requests** → `src/proxy.ts` checks cookie presence and validity; each server action calls `requireAuth()`

**State Management:**
- **Server state**: MongoDB via Mongoose (single source of truth)
- **Admin client state**: `useState` in `AdminDashboardClient` hydrated from server props
- **Session state**: JWT in HTTP-only cookie (stateless on server, verified per request)
- **Rate limit state**: In-memory `RateLimiterMemory` (resets on restart)

## Key Abstractions

**LocalizedString (MongoDB sub-document):**
- Purpose: Represents content in three locales as a nested object `{ en, ar, de }`
- Examples: `src/backend/models/BlogPost.ts:4-8`, `src/backend/models/Project.ts:3-8`, `src/backend/models/Skill.ts:3-8`
- Pattern: English required (`required: true`), Arabic and German optional (`default: ""`)
- Fallback everywhere: `field[locale] || field['en'] || "Default"`

**Server Action Result:**
- Purpose: Uniform return type from all server actions
- Pattern: `{ success: boolean, error?: string, [data]?: any }` or redirect on auth actions
- Examples: `src/backend/actions/contact.ts:42`, `src/backend/actions/projects.ts:99`

**Section-based SiteConfig:**
- Purpose: Key-value store for site-wide configuration (hero, about, global, social, security)
- Location: `src/backend/models/SiteConfig.ts`
- Pattern: `{ section: string, content: Schema.Types.Mixed }` — each section has its own Zod schema in `src/backend/actions/site-config.ts`

**Container/Client Component Split:**
- Purpose: Async server components fetch data, then pass to "use client" components
- Examples:
  - `NavbarContainer.tsx` (server, fetches site title) → `Navbar.tsx` (client, handles mobile menu state)
  - `ContactFormContainer.tsx` (server) → `ContactForm.tsx` (client, react-hook-form)
  - `src/app/admin/page.tsx` (server, fetches all data) → `AdminDashboardClient.tsx` (client, tabs state)

**Dynamic 3D Import Pattern:**
- Purpose: Three.js scenes excluded from SSR to avoid hydration errors
- Pattern: `dynamic(() => import("..."), { ssr: false })` wrapped in `<Suspense>`
- Example: `src/frontend/components/3d/DynamicThreeBackground.tsx`

## Entry Points

**Proxy/Middleware:**
- Location: `src/proxy.ts`
- Triggers: Every incoming request matching the matcher pattern
- Responsibilities: Admin auth guard (JWT cookie check), public i18n routing delegation

**Public Root Layout:**
- Location: `src/app/[locale]/layout.tsx`
- Triggers: Any `/[locale]/*` page render
- Responsibilities: HTML shell, fonts (Cairo), dark theme, 3D background, JSON-LD, metadata generation (OG, Twitter, Google verification)

**Admin Root Layout:**
- Location: `src/app/admin/layout.tsx`
- Triggers: Any `/admin/*` page render
- Responsibilities: Separate HTML shell with Geist fonts, system theme, `robots: { index: false }`

**Home Page:**
- Location: `src/app/[locale]/page.tsx`
- Triggers: `GET /`, `GET /en`, `GET /ar`, `GET /de`
- Responsibilities: Hero section, skills grid, services teaser, testimonials, contact form, cookie consent

**Admin Dashboard:**
- Location: `src/app/admin/page.tsx`
- Triggers: `GET /admin`
- Responsibilities: Server component that loads all data (skills, projects, posts, messages, services, testimonials, catalog, config) and passes to client dashboard

**OG Image API:**
- Location: `src/app/api/og/route.tsx`
- Triggers: `GET /api/og?title=...&subtitle=...&type=...`
- Responsibilities: Edge-runtime dynamic OpenGraph image generation using `ImageResponse`

**Sitemap:**
- Location: `src/app/sitemap.ts`
- Triggers: `GET /sitemap.xml` (revalidates every hour)
- Responsibilities: Generates XML sitemap with all locales × static routes + dynamic blog posts and projects

## Architectural Constraints

- **Threading:** Single-threaded Node.js event loop. No worker threads used. Server actions run in the same process as Next.js server.
- **Global state:** MongoDB connection cached on `global.mongoose` (`src/backend/lib/db.ts:25-28`). Rate limiter is an in-memory singleton (`src/backend/lib/rate-limit.ts:4`). Both reset on server restart.
- **Circular imports:** No known circular dependency chains. `src/backend/lib/auth.ts` uses dynamic `require()` for db and SiteConfig to avoid circular issues during password change checks.
- **Server-only boundary:** `src/backend/lib/db.ts`, `auth.ts`, `rate-limit.ts`, `session.ts` are marked `import 'server-only'` — they cannot be imported by client components directly.
- **Client-side imports of server actions:** Server actions (`"use server"`) are imported directly by client components (e.g., `ContactForm.tsx` imports `sendContactEmail`). This is the standard Next.js pattern.
- **No test framework configured:** Type checking relies on `npm run build` and IDE. No `vitest`, `jest`, or `cypress` setup exists.

## Anti-Patterns

### Dynamic require() in Auth Verification

**What happens:** `src/backend/lib/auth.ts:21-23` uses `require('@/backend/lib/db').default` and `require('@/backend/models/SiteConfig')` inside `verifySession()` to check if password was changed since session issued.
**Why it's wrong:** Dynamic requires are brittle with bundlers, bypass tree-shaking, and are a code smell indicating a potential circular dependency.
**Do this instead:** Use static `import` at the top of the file. If circular dependency exists, extract the shared logic into a separate module without mutual imports.

### JSON.parse(JSON.stringify()) for Serialization

**What happens:** Every server action that queries MongoDB wraps results in `JSON.parse(JSON.stringify())` to strip Mongoose document methods before crossing the server/client boundary.
**Why it's wrong:** It works but is a blunt instrument — serializes the entire document including internal fields, and fails silently on circular references or special types (Date, Buffer).
**Do this instead:** Use Mongoose `.lean()` (already done) and a selective serializer that only picks needed fields, or use `.toObject()` with selective projection.

### Inline locale strings in page components

**What happens:** `src/app/[locale]/page.tsx:157-163` has hardcoded localized strings (Arabic, German, English) directly in the component rather than in `messages/` files.
**Why it's wrong:** Bypasses the i18n system, making translation management inconsistent and requiring code changes to update text.
**Do this instead:** Move all user-facing strings to `messages/{locale}.json` and use `useTranslations()` or `getTranslations()`.

## Error Handling

**Strategy:** Try/catch in server actions returning `{ success: false, error: "message" }` objects. Client components display error state from the returned object.

**Patterns:**
- Server actions catch errors and return structured results: `src/backend/actions/contact.ts:42-45`
- Zod validation errors: `error.issues.map(e => e.message).join(", ")` — uses Zod 4's `issues` property (not `errors`)
- Auth failures: `requireAuth()` calls `redirect('/admin/login')` — no error object, immediate redirect
- Rate limit exceeded: throws `Error("Too many requests...")` which is caught and returned as structured error
- DB connection failures: `src/backend/lib/db.ts:54-58` clears cached promise and rethrows

**Error boundaries:**
- `src/frontend/components/ui/error-boundary.tsx` exists for client-side error catching

## Cross-Cutting Concerns

**Logging:** Standard `console.log`, `console.error`, `console.warn`. No structured logging framework. Security events logged with `[Security]` prefix (`src/proxy.ts:35,40`). Translation operations log character counts.

**Validation:** Zod v4 for all server action inputs. Schemas defined inline in action files. Contact form has dedicated schema in `src/frontend/lib/validations/contact.ts`. Backup restore validates structure with Zod before processing.

**Authentication:** Dual-check pattern — `src/proxy.ts` checks JWT cookie at middleware level for page access; each server action independently calls `requireAuth()` for data protection. Session invalidation on password change via `lastPasswordReset` timestamp.

**Sanitization:** DOMPurify (`isomorphic-dompurify`) applied at storage time (in `site-config.ts` and `service-catalog.ts`) and at render time (via `src/frontend/lib/sanitize.ts`). Explicit tag/attribute allowlists.

---

*Architecture analysis: 2026-06-17*
