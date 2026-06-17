# Codebase Structure

**Analysis Date:** 2026-06-17

## Directory Layout

```
[project-root]/
├── .planning/                 # GSD planning artifacts
├── messages/                  # next-intl translation JSON files (en.json, ar.json, de.json)
├── public/                    # Static assets (images, favicon, llms.txt)
│   └── uploads/               # Uploaded media served at /api/uploads/[filename]
├── scripts/                   # Utility scripts (slug checks, translation, email test)
├── src/                       # Application source code
│   ├── app/                   # Next.js App Router (pages, layouts, API routes, SEO)
│   │   ├── [locale]/          # Public localized pages (en, ar, de)
│   │   │   ├── about/         # About page
│   │   │   ├── blog/          # Blog listing + [slug] dynamic route
│   │   │   ├── projects/      # Projects listing + [slug] dynamic route
│   │   │   ├── services/      # Services & Pricing page
│   │   │   ├── layout.tsx     # Public root layout (theme, 3D bg, JSON-LD)
│   │   │   └── page.tsx       # Home page
│   │   ├── admin/             # Admin panel (NOT localized)
│   │   │   ├── login/         # Login page
│   │   │   ├── layout.tsx     # Admin root layout (Geist fonts)
│   │   │   └── page.tsx       # Dashboard (server component, loads all data)
│   │   ├── api/               # API route handlers
│   │   │   ├── og/            # Dynamic OG image generation (edge runtime)
│   │   │   └── uploads/       # File serving endpoint
│   │   ├── favicon.ico
│   │   ├── globals.css        # Tailwind v4 + custom neon theme variables
│   │   ├── robots.ts          # robots.txt generation
│   │   └── sitemap.ts         # Dynamic sitemap.xml generation
│   ├── backend/               # Server-side logic (MUST NOT import client components)
│   │   ├── actions/           # Server Actions ("use server")
│   │   │   ├── ai.ts          # Image upload + on-demand translation
│   │   │   ├── auth.ts        # Login, logout, password change
│   │   │   ├── backup.ts      # Export/import full data backup
│   │   │   ├── blog.ts        # Blog CRUD, slug generation
│   │   │   ├── contact.ts     # Contact form submission + rate limiting
│   │   │   ├── home.ts        # Public data aggregator (skills, projects, services)
│   │   │   ├── media.ts       # Media/file management
│   │   │   ├── messages.ts    # Contact message management (read/unread/delete)
│   │   │   ├── projects.ts    # Project CRUD
│   │   │   ├── service-catalog.ts  # Service catalog CRUD + sanitization
│   │   │   ├── services.ts    # Services CRUD
│   │   │   ├── site-config.ts # Site-wide configuration (hero, about, social, security)
│   │   │   ├── skills.ts      # Skills CRUD
│   │   │   └── testimonials.ts # Testimonials CRUD
│   │   ├── lib/               # Backend infrastructure libraries
│   │   │   ├── auth.ts        # Password hashing, session verification, requireAuth()
│   │   │   ├── db.ts          # MongoDB connection singleton (cached on global)
│   │   │   ├── rate-limit.ts  # In-memory rate limiter (login, contact)
│   │   │   ├── session.ts     # JWT encrypt/decrypt (jose HS256)
│   │   │   ├── translation-service.ts  # Google Gemini auto-translate
│   │   │   └── upload.ts      # File save/delete to ./uploads/
│   │   └── models/            # Mongoose schemas (export model + interface)
│   │       ├── BlogPost.ts
│   │       ├── ContactLog.ts
│   │       ├── Project.ts
│   │       ├── Service.ts
│   │       ├── ServiceCatalog.ts
│   │       ├── SiteConfig.ts
│   │       ├── Skill.ts
│   │       └── Testimonial.ts
│   ├── frontend/              # Client-side code (MUST NOT import server-only modules)
│   │   ├── components/        # React components
│   │   │   ├── 3d/            # Three.js scenes (SSR-disabled via dynamic import)
│   │   │   │   ├── DynamicThreeBackground.tsx  # Particle background (mobile skips)
│   │   │   │   ├── Hero3DContainer.tsx
│   │   │   │   ├── HeroGeometry.tsx
│   │   │   │   ├── InteractiveBackground.tsx
│   │   │   │   ├── Philosophy3D.tsx
│   │   │   │   ├── Philosophy3DContainer.tsx
│   │   │   │   ├── TechStack3D.tsx
│   │   │   │   ├── TechStack3DContainer.tsx
│   │   │   │   └── ThreeBackground.tsx
│   │   │   ├── about/         # About page sections
│   │   │   │   ├── ExperienceTimeline.tsx
│   │   │   │   ├── PersonalDetails.tsx
│   │   │   │   ├── ProfileHero.tsx
│   │   │   │   └── SectionWrapper.tsx
│   │   │   ├── admin/         # Admin panel components
│   │   │   │   ├── about/AboutManager.tsx
│   │   │   │   ├── blog/BlogManager.tsx, PostEditorDialog.tsx
│   │   │   │   ├── messages/MessagesList.tsx
│   │   │   │   ├── projects/ProjectsManager.tsx, ProjectForm.tsx, AddProjectDialog.tsx, EditProjectDialog.tsx
│   │   │   │   ├── security/ChangePasswordForm.tsx
│   │   │   │   ├── services/ServicesManager.tsx, ServiceCatalogManager.tsx, CatalogMetaForm.tsx, etc.
│   │   │   │   ├── settings/GlobalConfigForm.tsx, BackupManager.tsx, ContactInfoForm.tsx
│   │   │   │   ├── shared/SiteConfigForm.tsx, SocialLinksForm.tsx, RichTextEditor.tsx, ImageUpload.tsx, etc.
│   │   │   │   ├── skills/SkillsManager.tsx, SkillForm.tsx, AddSkillDialog.tsx, EditSkillDialog.tsx
│   │   │   │   ├── testimonials/TestimonialsManager.tsx
│   │   │   │   └── AdminDashboardClient.tsx  # Main admin tabs container
│   │   │   ├── blog/          # Public blog display components
│   │   │   │   ├── BlogCard.tsx
│   │   │   │   └── BlogList.tsx
│   │   │   ├── services/      # Public services display components
│   │   │   │   ├── CatalogSection.tsx
│   │   │   │   └── TermsAccordion.tsx
│   │   │   ├── ui/            # shadcn/ui primitives (New York style)
│   │   │   │   ├── alert-dialog.tsx, badge.tsx, button.tsx, card.tsx
│   │   │   │   ├── checkbox.tsx, dialog.tsx, dropdown-menu.tsx
│   │   │   │   ├── error-boundary.tsx, form.tsx, input.tsx, label.tsx
│   │   │   │   ├── popover.tsx, scroll-area.tsx, tabs.tsx, textarea.tsx
│   │   │   │   ├── ImageZoomWrapper.tsx, Lightbox.tsx
│   │   │   ├── AnimatedBackground.tsx
│   │   │   ├── ContactForm.tsx        # Client contact form (react-hook-form + zod)
│   │   │   ├── ContactFormContainer.tsx # Server wrapper for ContactForm
│   │   │   ├── ContactInfoCard.tsx
│   │   │   ├── CookieConsent.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── GlobalBackground.tsx
│   │   │   ├── HeroHeader.tsx         # Animated hero with availability badge
│   │   │   ├── LocaleSwitcher.tsx
│   │   │   ├── Navbar.tsx             # Client navbar with mobile menu
│   │   │   ├── NavbarContainer.tsx    # Server wrapper for Navbar
│   │   │   ├── ProjectCTA.tsx
│   │   │   ├── ScrollToTop.tsx
│   │   │   ├── ServicesSection.tsx
│   │   │   ├── SocialProof.tsx
│   │   │   ├── SpotlightCard.tsx
│   │   │   ├── TestimonialsSection.tsx
│   │   │   ├── ThemeToggle.tsx
│   │   │   └── theme-provider.tsx     # next-themes wrapper
│   │   ├── constants/
│   │   │   └── icons.ts              # Icon name → Lucide component mapping
│   │   └── lib/              # Client-side utilities
│   │       ├── sanitize.ts          # DOMPurify wrapper (tag/attribute allowlists)
│   │       ├── utils.ts             # cn() = clsx + tailwind-merge
│   │       └── validations/
│   │           └── contact.ts       # Contact form Zod schema
│   ├── localization/          # next-intl configuration
│   │   ├── navigation.ts      # Typed Link, usePathname, useRouter
│   │   ├── request.ts         # Message loader (maps [locale] → messages/{locale}.json)
│   │   └── routing.ts         # Locale definition (en, ar, de; prefix: as-needed)
│   └── proxy.ts               # Request middleware: admin auth guard + i18n routing
├── uploads/                   # Uploaded media files (bind-mounted in Docker)
├── .env                       # Environment variables (never committed)
├── .gitignore
├── .dockerignore
├── AGENTS.md                  # Agent instructions (architecture overview)
├── CHANGELOG.md
├── DESIGN.md                  # Visual design system reference
├── PRODUCT.md
├── SECURITY.md
├── components.json            # shadcn/ui configuration
├── deploy.sh                  # Docker deployment script
├── docker-compose.yml         # App + MongoDB (mongo:7) with health checks
├── Dockerfile                 # Multi-stage: base → deps → builder → runner
├── eslint.config.mjs          # ESLint config (next/core-web-vitals + typescript)
├── next.config.ts             # Next.js config (standalone, CSP, security headers)
├── package.json               # Dependencies and scripts
├── package-lock.json
├── postcss.config.mjs         # PostCSS with @tailwindcss/postcss
├── tsconfig.json              # TypeScript config (strict, @/* path alias)
└── README.md
```

## Directory Purposes

**`src/app/`:**
- Purpose: Next.js App Router — the routing and page layer. Every file here defines a route, layout, or API endpoint.
- Contains: `page.tsx`, `layout.tsx`, `route.tsx`/`route.ts`, `robots.ts`, `sitemap.ts`, `globals.css`
- Key files: `src/app/[locale]/layout.tsx` (public shell), `src/app/admin/layout.tsx` (admin shell), `src/app/[locale]/page.tsx` (home)

**`src/backend/`:**
- Purpose: All server-side logic. This directory MUST NOT be imported by client components (enforced by `server-only` package in `lib/` files).
- Contains: Server actions (`actions/`), infrastructure libraries (`lib/`), Mongoose schemas (`models/`)
- Key files: `src/backend/lib/db.ts` (connection singleton), `src/backend/lib/auth.ts` (auth guard), `src/backend/actions/auth.ts` (login/logout)

**`src/frontend/`:**
- Purpose: All client-side code — React components, hooks, utilities, and form validations.
- Contains: React components organized by domain (`admin/`, `blog/`, `about/`, `services/`, `ui/`, `3d/`), utility functions (`lib/`), constants (`constants/`)
- Key files: `src/frontend/components/ui/` (shadcn/ui base), `src/frontend/components/admin/AdminDashboardClient.tsx` (admin hub), `src/frontend/lib/sanitize.ts`

**`src/localization/`:**
- Purpose: next-intl configuration for internationalization routing, message loading, and typed navigation.
- Contains: Three small config files (`routing.ts`, `request.ts`, `navigation.ts`)
- Key files: `src/localization/routing.ts` (defines `['en', 'ar', 'de']` with `localePrefix: 'as-needed'`)

**`messages/`:**
- Purpose: Static translation strings for all UI text rendered via `useTranslations()` / `getTranslations()`.
- Contains: `en.json`, `ar.json`, `de.json` — flat JSON files with nested namespace keys
- Key files: `messages/en.json` (primary/fallback locale)

**`public/`:**
- Purpose: Static assets served at the web root. Also contains `llms.txt` for AI crawler visibility.
- Contains: Images, favicon, `llms.txt`, Google verification HTML
- Generated: No
- Committed: Yes (except `public/uploads/` which is uploaded at runtime)

**`uploads/`:**
- Purpose: Runtime file storage for uploaded media (project images, blog images, etc.)
- Contains: User-uploaded media files
- Generated: Yes (at runtime)
- Committed: No (gitignored, bind-mounted in Docker)

**`scripts/`:**
- Purpose: One-off utility and maintenance scripts
- Contains: `check-slugs.ts`, `fix-slugs.ts`, `translate-messages.ts`, `test_email.js.bak`
- Key files: `scripts/translate-messages.ts` (auto-translates messages/ JSON files via Gemini)

**`.planning/`:**
- Purpose: GSD framework planning artifacts — specs, plans, codebase maps, learnings
- Generated: Yes (by GSD commands)
- Committed: Yes

## Key File Locations

**Entry Points:**
- `src/proxy.ts`: Request middleware — first code executed for every matching request (auth guard + i18n)
- `src/app/[locale]/layout.tsx`: Public root layout — HTML shell for all localized pages
- `src/app/admin/layout.tsx`: Admin root layout — separate HTML shell for admin panel
- `src/app/[locale]/page.tsx`: Home page — main landing page
- `src/app/admin/page.tsx`: Admin dashboard — loads all content types for management

**Configuration:**
- `next.config.ts`: Next.js configuration — standalone output, CSP, security headers, server action body limit (50MB)
- `tsconfig.json`: TypeScript config — `@/*` path alias, strict mode, `ES2022` target, bundler module resolution
- `postcss.config.mjs`: PostCSS with `@tailwindcss/postcss` plugin
- `eslint.config.mjs`: ESLint with `next/core-web-vitals` and `@typescript-eslint`
- `docker-compose.yml`: Container orchestration — app (port 80→APP_PORT) + MongoDB (mongo:7) with health checks
- `Dockerfile`: Multi-stage build — base (node:20-alpine) → deps (npm install) → builder (npm run build) → runner (standalone)
- `components.json`: shadcn/ui configuration — New York style, CSS variables, `src/frontend/components/ui` path
- `.env`: Runtime environment variables — `MONGODB_URI`, `ADMIN_SECRET`, `ADMIN_PASSWORD`, `GEMINI_API_KEY`, SMTP, etc.

**Core Logic:**
- `src/backend/lib/db.ts`: MongoDB connection — singleton cached on `global.mongoose` for hot-reload safety
- `src/backend/lib/auth.ts`: Authentication — `requireAuth()`, `verifySession()`, `hashPassword()`, `verifyPassword()`
- `src/backend/lib/session.ts`: JWT handling — `encrypt()` and `decrypt()` using `jose` HS256
- `src/backend/lib/rate-limit.ts`: Rate limiting — 5 attempts per 15 minutes, in-memory
- `src/backend/lib/translation-service.ts`: Google Gemini AI translation between en/ar/de
- `src/backend/lib/upload.ts`: File handling — save uploaded files to `./uploads/` with UUID filenames

**Testing:**
- No test framework configured. No test files exist. Type checking relies on `npm run build` and IDE.

**SEO:**
- `src/app/sitemap.ts`: Dynamic sitemap — all locales × all routes + blog posts + projects, hourly revalidation
- `src/app/robots.ts`: robots.txt — allows `/`, blocks `/admin` and `/api`, references sitemap
- `src/app/api/og/route.tsx`: OpenGraph image generation — parameterized by title, subtitle, type
- `src/app/[locale]/layout.tsx`: Root metadata — title template, OG, Twitter cards, Google verification, JSON-LD `Person`
- `src/app/[locale]/blog/[slug]/page.tsx`: Blog post metadata — `BlogPosting` + `BreadcrumbList` JSON-LD, hreflang alternates

## Naming Conventions

**Files:**
- **PascalCase** for component files: `ContactForm.tsx`, `AdminDashboardClient.tsx`, `NavbarContainer.tsx`
- **kebab-case** for UI primitives: `alert-dialog.tsx`, `dropdown-menu.tsx`, `scroll-area.tsx`
- **camelCase** for utility/action files: `sanitize.ts`, `rate-limit.ts`, `translation-service.ts`
- **PascalCase** for model files: `BlogPost.ts`, `SiteConfig.ts`, `ServiceCatalog.ts`
- **route.ts** / **route.tsx** for API route handlers
- **page.tsx** for page components
- **layout.tsx** for layouts

**Directories:**
- **kebab-case** for multi-word directories: `rate-limit`, `service-catalog`, `site-config`
- **PascalCase** for component directories that export a main component: `ContactForm.tsx` (but the file is in flat `components/`)
- **flat structure** for leaf component directories — no nesting beyond one level under domain folders

**Functions (Server Actions):**
- **camelCase** for exported functions: `getProjects()`, `createPost()`, `sendContactEmail()`
- **verbNoun** pattern for mutations: `addProject()`, `deleteSkill()`, `toggleReadStatus()`
- **get** prefix for reads: `getSiteConfig()`, `getPosts()`, `getPublicData()`

**Interfaces:**
- **I prefix** for Mongoose document interfaces: `IBlogPost`, `ISkill`, `IService`, `IContactLog`
- **PascalCase** for component props interfaces: `HeroHeaderProps`, `AdminDashboardClientProps`

## Where to Add New Code

**New Feature (public-facing page):**
- Primary code: `src/app/[locale]/[feature-name]/page.tsx`
- Components: `src/frontend/components/[feature-name]/` (create new directory)
- Server actions: `src/backend/actions/[feature-name].ts`
- If data is needed: `src/backend/models/[FeatureName].ts` (Mongoose schema)
- Static translations: Add keys to `messages/en.json`, `messages/ar.json`, `messages/de.json`

**New Admin Section (content management):**
- Page integration: Add tab to `src/frontend/components/admin/AdminDashboardClient.tsx`
- Admin components: `src/frontend/components/admin/[section-name]/`
- Server actions: `src/backend/actions/[section-name].ts`
- Model (if new data type): `src/backend/models/[FeatureName].ts`

**New UI Component (shared/reusable):**
- shadcn-style primitive: `src/frontend/components/ui/[component-name].tsx`
- Domain-specific component: `src/frontend/components/[domain]/[ComponentName].tsx`

**New Utility (client-side):**
- Simple utility: `src/frontend/lib/[utility-name].ts`
- Validation schema: `src/frontend/lib/validations/[domain].ts`

**New Utility (server-side):**
- Infrastructure: `src/backend/lib/[utility-name].ts`
- Mark with `import 'server-only'` at the top

**New API Route:**
- `src/app/api/[route-name]/route.ts` or `route.tsx`

## Special Directories

**`.next/`:**
- Purpose: Next.js build output (compiled pages, static files, standalone server)
- Generated: Yes (by `npm run build`)
- Committed: No (gitignored)

**`node_modules/`:**
- Purpose: Installed npm dependencies
- Generated: Yes (by `npm install`)
- Committed: No (gitignored)

**`uploads/`:**
- Purpose: User-uploaded media (project images, blog images, etc.)
- Generated: Yes (by server actions at runtime)
- Committed: No (gitignored)
- Deployment: Bind-mounted volume in Docker (`./uploads:/app/uploads`)

**`graphify-out/`:**
- Purpose: Graphify knowledge graph output for codebase analysis
- Generated: Yes (by graphify tool)
- Committed: No (gitignored)

**`.impeccable/`:**
- Purpose: Impeccable design tool configuration and output
- Generated: Yes (by impeccable skill)
- Committed: Possibly (small config files)

---

*Structure analysis: 2026-06-17*
