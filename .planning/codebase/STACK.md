# Technology Stack

**Analysis Date:** 2026-06-17

## Languages

**Primary:**
- TypeScript ^5 - Entire codebase; strict mode enabled in `tsconfig.json`
- JavaScript - ESLint config `eslint.config.mjs` and legacy scripts

**Secondary:**
- Python 3 - SEO analyzer script `seo_analyzer_v2.py` (Lighthouse-based analysis, not part of the app build)

## Runtime

**Environment:**
- Node.js 20 (Alpine) - Dockerfile `node:20-alpine`; no `.nvmrc` or `.node-version` file present

**Package Manager:**
- npm (10.x) - `package-lock.json` present (v3 lockfile format)

**ES Module System:**
- `"module": "esnext"`, `"moduleResolution": "bundler"` in `tsconfig.json`
- Target: `ES2022`

## Frameworks

**Core:**
- Next.js `16.0.10` - App Router with `output: 'standalone'` for Docker deployment
- React `19.2.1` / React DOM `19.2.1` - UI library
- Tailwind CSS `^4` - Utility-first CSS; PostCSS plugin `@tailwindcss/postcss` (no `tailwind.config` file)

**UI Component Library:**
- shadcn/ui - New York style, RSC-enabled, Lucide icons; components in `src/frontend/components/ui/`
- Radix UI primitives (`@radix-ui/react-*`): alert-dialog, checkbox, dialog, dropdown-menu, label, popover, scroll-area, slot, tabs

**Animation & 3D:**
- Framer Motion `^12` - Page/component transitions, scroll animations, parallax
- Three.js `^0.182` with `@react-three/fiber` `^9` and `@react-three/drei` `^10` - 3D scenes (hero, tech stack, philosophy, interactive background)
- GSAP `^3` with ScrollTrigger plugin - Canvas-based particle background in `ThreeBackground.tsx`

**Rich Text:**
- Tiptap `^3` (22 packages) - WYSIWYG editor for blog posts in admin panel; extensions: bubble-menu, color, floating-menu, font-family, highlight, image, link, placeholder, table (cell/header/row), text-align, text-style, underline, youtube, starter-kit

**Forms & Validation:**
- react-hook-form `^7` with `@hookform/resolvers` `^5` - Admin forms
- zod `^4` - Schema validation for all server actions; `error.issues` API (not `error.errors`)

**Internationalization:**
- next-intl `^4` - 3 locales (en, ar, de); static strings in `messages/{locale}.json`; `@/src/localization/` config

**Drag & Drop:**
- @dnd-kit/core `^6`, @dnd-kit/sortable `^10` - Admin panel reordering (projects, skills, services)

**Markdown:**
- marked `^17` - Rendering markdown to HTML
- gray-matter `^4` - Frontmatter parsing

**Icons:**
- lucide-react `^0.561` - Primary icon set for shadcn/ui
- react-icons `^5` - Additional icon library

## Key Dependencies

**Critical:**
- `mongoose` `^9.0.2` - MongoDB ODM; connection caching, encryption support (`mongodb+srv://`)
- `jose` `^6.1.3` - JWT sign/verify (HS256); no NextAuth — custom session management
- `bcryptjs` `^3.0.3` - Password hashing (cost factor 10)
- `zod` `^4.2.1` - Runtime schema validation for all CRUD/backup/server actions
- `next-intl` `^4.6.1` - Full i18n (routing, middleware, request config)
- `isomorphic-dompurify` `^2.34` - HTML sanitization (server + client) for blog/content XSS prevention

**Infrastructure:**
- `rate-limiter-flexible` `^9` - In-memory rate limiting (login: 5/15min, contact: 3/15min)
- `server-only` `^0.0.1` - Build-time guard preventing server code leaking to client
- `helmet` `^8.1.0` - HTTP security headers (imported but may be redundant given `next.config.ts` headers)

**AI / ML:**
- `@google/generative-ai` `^0.24.1` - Google Gemini API for content translation (model: `gemini-2.0-flash`)
- `replicate` `^1.4.0` - Present in `package.json` but **not imported anywhere** in source code

**Email (unused in source):**
- `nodemailer` `^7.0.11` - Present in dependencies but no `sendMail` or `createTransport` calls found; SMTP env vars exist for future use

## Configuration

**Environment:**
- `.env` file present - contains secrets (never read contents)
- `dotenv` `^17.2.3` - Used by `scripts/translate-messages.ts` for loading `.env` / `.env.local`
- Key env vars: `MONGODB_URI`, `ADMIN_SECRET`, `ADMIN_PASSWORD`, `ADMIN_EMAIL`, `NEXT_PUBLIC_BASE_URL`, `SMTP_*`, `GEMINI_API_KEY`
- `ADMIN_SECRET` must be ≥16 chars (HS256 minimum); app throws at startup if missing

**Build:**
- `next.config.ts` - Standalone output, disabled `poweredByHeader`, 50MB server action body limit, CSP headers, security headers
- `tsconfig.json` - `"strict": true`, path alias `@/*` → `./src/*`
- `postcss.config.mjs` - `@tailwindcss/postcss` plugin (Tailwind v4)
- `eslint.config.mjs` - `eslint-config-next` with `core-web-vitals` + `typescript` configs; `no-explicit-any: off`, `no-unused-vars: warn`
- `components.json` - shadcn/ui config (new-york, rsc, tsx, neutral base, CSS variables)

## Platform Requirements

**Development:**
- Node.js 20+
- MongoDB running locally (e.g., via `docker compose up -d mongodb`)
- `npm install && npm run dev` (runs on port 80)
- No dedicated typecheck or test commands built into `package.json`

**Production:**
- Docker (multi-stage: `base → deps → builder → runner`)
- Docker Compose: `app` (Next.js standalone on port 80) + `mongodb` (Mongo 7)
- Non-root user `nextjs` (uid 1001) for runner stage
- Uploads directory: bind-mounted from `./uploads`
- MongoDB data: named Docker volume `portfolio-mongodb-data`

---

*Stack analysis: 2026-06-17*
