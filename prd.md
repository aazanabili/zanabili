# Product Requirements Document (PRD)

## Zanabili Portfolio & Blog

**Version:** 0.2.0
**Last Updated:** 2026-06-16
**Domain:** my.zanabili.dev
**Status:** Production

---

## 1. Product Overview

A full-stack multilingual personal portfolio and blog website with an integrated admin dashboard. The application serves as the primary professional web presence for Zanabili, showcasing projects, skills, services, blog posts, and contact information. It supports three languages (English, Arabic, German) with RTL support for Arabic.

---

## 2. Technology Stack

| Layer | Technology | Version |
|---|---|---|
| Framework | Next.js (App Router) | 16.0.10 |
| Language | TypeScript | ^5 |
| UI | React | 19.2.1 |
| Styling | Tailwind CSS v4 | ^4 |
| UI Primitives | shadcn/ui (Radix) | new-york style |
| Animation | Framer Motion | ^12.23 |
| Backgrounds | CSS gradients (no WebGL/3D runtime) | - |
| Database | MongoDB (Mongoose) | ^9.0.2 |
| Auth | jose (JWT HS256) + bcryptjs | ^6.1.3 / ^3.0.3 |
| i18n | next-intl | ^4.6.1 |
| Rich Text Editor | Tiptap | ^3.14.0 |
| Forms | React Hook Form + Zod | ^7.68 / ^4.2.1 |
| Drag & Drop | @dnd-kit | ^6.3.1 |
| AI Translation | OpenAI-compatible provider (default OpenCode Go) | - |
| Email | Resend | ^6.14.0 |
| Containerization | Docker + Docker Compose | - |

---

## 3. Architecture

### 3.1 Directory Structure

```
portfolio/
|-- src/
|   |-- app/                        # Next.js App Router
|   |   |-- [locale]/               # Public pages (en, ar, de)
|   |   |   |-- page.tsx            # Homepage
|   |   |   |-- about/page.tsx      # About page
|   |   |   |-- blog/               # Blog listing + [slug] detail
|   |   |   |-- projects/[slug]/    # Project detail pages
|   |   |-- admin/                  # Admin panel (not localized)
|   |   |   |-- login/page.tsx      # Admin login
|   |   |   |-- page.tsx            # Admin dashboard
|   |   |-- api/                    # API routes
|   |   |   |-- admin/              # CRUD endpoints (blog, projects)
|   |   |   |-- uploads/[filename]/ # File serving
|   |   |-- globals.css             # Global styles (light/dark design tokens)
|   |   |-- robots.ts               # Dynamic robots.txt
|   |   |-- sitemap.ts              # Dynamic sitemap
|   |-- backend/
|   |   |-- actions/                # Server Actions (CRUD, auth, AI, backup)
|   |   |-- lib/                    # DB connection, auth, session, rate-limit, upload
|   |   |-- models/                 # Mongoose schemas
|   |-- frontend/
|   |   |-- components/
|   |   |   |-- motion/               # Reveal motion primitive (framer-motion)
|   |   |   |-- admin/              # Admin dashboard components
|   |   |   |-- about/              # About page components
|   |   |   |-- blog/               # Blog components
|   |   |   |-- ui/                 # shadcn/ui primitives
|   |   |-- lib/                    # Utilities (sanitize, cn, validations)
|   |   |-- constants/              # Icon registry
|   |-- localization/               # next-intl config (routing, request, navigation)
|   |-- middleware.ts               # Auth guard + i18n routing
|-- messages/                       # Translation files (en.json, ar.json, de.json)
|-- uploads/                        # User-uploaded media files
|-- public/                         # Static assets
|-- scripts/                        # Utility scripts (translate, slug-fix)
|-- Dockerfile                      # Multi-stage build for Next.js
|-- docker-compose.yml              # Full stack (app + MongoDB)
|-- .env.example                    # Environment variable template
```

### 3.2 Data Flow

```
Browser --> Middleware (auth + i18n) --> Next.js App Router
                                            |
                                    Server Actions ("use server")
                                            |
                                    Mongoose --> MongoDB
                                            |
                                    File System (uploads/)
```

### 3.3 Authentication Flow

1. Admin visits `/admin/login`, enters password (no username).
2. Password verified against hashed value in DB (`SiteConfig.security`) or env var `ADMIN_PASSWORD`. No hardcoded fallback — login is disabled if neither is configured.
3. JWT token (HS256, 1-day expiry) stored in HTTP-only `SameSite=Strict` cookie `admin_session`.
4. Middleware (`src/proxy.ts`) validates JWT on every `/admin/*` request (except `/admin/login`).
5. Every admin server action independently calls `requireAuth()` for defense-in-depth.
6. Session freshness check: token must be issued after last password reset.

---

## 4. Database Models

### 4.1 Project
| Field | Type | Description |
|---|---|---|
| title | `{ en, ar, de }` | Localized title |
| description | `{ en, ar, de }` | Localized description (HTML) |
| slug | String (unique) | URL-friendly identifier |
| tech_stack | [String] | Technologies used |
| image | String | Cover image URL |
| repo_url | String | GitHub repository link |
| live_url | String | Live demo link |
| isPinned | Boolean | Pin to top of list |
| order | Number | Display order |

### 4.2 Skill
| Field | Type | Description |
|---|---|---|
| name | `{ en, ar, de }` | Localized name |
| description | `{ en, ar, de }` | Localized description |
| image | String | Skill icon/image |
| proficiency | Number (0-100) | Proficiency percentage |
| category | String | Skill category |
| isPinned | Boolean | Pin to top |
| order | Number | Display order |

### 4.3 BlogPost
| Field | Type | Description |
|---|---|---|
| title | `{ en, ar, de }` | Localized title |
| content | `{ en, ar, de }` | Localized content (HTML) |
| slug | String (unique) | URL-friendly identifier |
| tags | [String] | Post tags |
| coverImage | String | Cover image URL |
| published | Boolean | Published state |
| isPinned | Boolean | Pin to top |
| order | Number | Display order |

### 4.4 Service
| Field | Type | Description |
|---|---|---|
| title | `{ en, ar, de }` | Localized title |
| description | `{ en, ar, de }` | Localized description |
| icon | String | Icon identifier |
| isPinned | Boolean | Pin to top |
| order | Number | Display order |

### 4.5 SiteConfig
| Field | Type | Description |
|---|---|---|
| section | String (unique) | Config section key (hero, about, global, security, social) |
| content | Mixed | Flexible JSON content per section |

### 4.6 ContactLog
| Field | Type | Description |
|---|---|---|
| name | String | Sender name |
| email | String | Sender email |
| message | String | Message content |
| ip | String | Sender IP |
| isRead | Boolean | Read status |

---

## 5. Features

### 5.1 Public Website

#### Homepage (`/[locale]`)
- Hero section with animated text and a CSS gradient backdrop
- Services showcase section
- Featured projects with SpotlightCard hover effects
- Skills display with proficiency bars
- Contact form with validation (Zod) and rate limiting
- Cookie consent banner

#### About Page (`/[locale]/about`)
- Profile hero with image
- Personal details and introduction
- Philosophy section
- Experience timeline

#### Blog (`/[locale]/blog`)
- Blog listing with search functionality
- Individual post pages (`/[locale]/blog/[slug]`)
- Rich HTML content rendering with sanitization (DOMPurify)

#### Projects (`/[locale]/projects/[slug]`)
- Individual project detail pages
- Technology stack display
- Links to repository and live demo

#### Cross-Cutting
- Full i18n support (English, Arabic, German)
- RTL layout support for Arabic
- Light/Dark theme toggle (default: light; dark mode available via the toggle)
- Responsive design (mobile-first)
- Dynamic sitemap and robots.txt
- JSON-LD structured data (Person schema)
- OpenGraph + Twitter card metadata
- Security headers (HSTS, CSP, X-Frame-Options, etc.)

### 5.2 Admin Dashboard (`/admin`)

#### Authentication
- Password-only login (no username)
- Rate limiting: 5 attempts per 15 minutes
- JWT session with HTTP-only cookie

#### Content Management (7 Tabs)
1. **Messages** - View/manage contact form submissions, mark as read
2. **Skills** - CRUD, drag-and-drop reorder, pin/unpin, image upload
3. **Projects** - CRUD, drag-and-drop reorder, pin/unpin, image upload, tech stack tags
4. **Services** - CRUD, drag-and-drop reorder, pin/unpin, icon picker
5. **Blog** - CRUD, Tiptap rich text editor (resizable images, YouTube embeds, tables, font size), publish/unpublish
6. **About Page** - Hero config, personal details, introduction, philosophy, experience entries
7. **Settings** - Global config (site title, favicon), social links, password change, backup export/restore

#### AI Integration
- Google Gemini 2.0 Flash auto-translation
- When content is saved in one language, automatically translates to the other two
- Supports text, HTML, and structured object translation

#### Media Management
- Image upload to server filesystem (`uploads/`)
- Images served via `/api/uploads/[filename]`
- Image deletion

#### Data Backup
- Full database export to JSON
- Database restore from JSON backup

---

## 6. API Endpoints

| Method | Path | Purpose |
|---|---|---|
| GET/POST | `/api/admin/blog` | Blog CRUD |
| GET/PUT/DELETE | `/api/admin/blog/[id]` | Blog item operations |
| GET/POST | `/api/admin/projects` | Projects CRUD |
| GET/PUT/DELETE | `/api/admin/projects/[id]` | Project item operations |
| GET | `/api/uploads/[filename]` | Serve uploaded files |

Server Actions handle all other mutations (skills, services, about, settings, auth, contact, backup).

---

## 7. Environment Variables

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `ADMIN_SECRET` | Yes | JWT signing secret (HS256) |
| `ADMIN_PASSWORD` | Yes | Fallback admin password (used on first login) |
| `ADMIN_EMAIL` | Yes | Admin notification email |
| `NEXT_PUBLIC_BASE_URL` | Yes | Public base URL for the app |
| `SMTP_HOST` | No | SMTP server hostname |
| `SMTP_PORT` | No | SMTP server port |
| `SMTP_USER` | No | SMTP username |
| `SMTP_PASS` | No | SMTP password |
| `GEMINI_API_KEY` | No | Google Gemini API key for AI translation |

---

## 8. Deployment

### Docker (Recommended)

The application is fully containerized with Docker Compose:

```bash
# 1. Clone the repository
git clone <repo-url>
cd portfolio

# 2. Create environment file
cp .env.example .env
# Edit .env with your values

# 3. Build and start all services
docker compose up -d --build

# 4. Access the application
# App:     http://localhost
# Admin:   http://localhost/admin
# MongoDB: localhost:27017
```

**Services:**
- `app` - Next.js application (port 80)
- `mongodb` - MongoDB database (port 27017)

**Persistent Data:**
- `mongodb_data` volume - Database files
- `./uploads` bind mount - Uploaded media files

### Manual Deployment (Alternative)

```bash
npm install
npm run build
npm run start          # or use PM2: pm2 start npm --name "portfolio" -- run start
```

---

## 9. Security

- Password hashing with bcryptjs
- JWT (HS256) with 1-day expiry in HTTP-only `SameSite=Strict` cookies
- Defense-in-depth: middleware JWT check + `requireAuth()` in every admin server action
- Rate limiting on login (5 attempts / 15 min) and contact form (3 submissions / 15 min)
- Input validation with Zod schemas on all CRUD actions
- HTML sanitization with DOMPurify (isomorphic-dompurify) before storage and at render time
- CSP: `script-src 'self' 'unsafe-inline'` (no `unsafe-eval`), restricted connect-src and img-src
- Security headers: HSTS, X-Content-Type-Options, X-Frame-Options, CSP, Referrer-Policy, Permissions-Policy
- `poweredByHeader: false` (hides Next.js version)
- Backup restore wrapped in MongoDB transactions (atomic), validated with Zod
- robots.txt blocks `/admin` and `/api`; admin layout has `robots: { index: false, follow: false }`
- Admin routes protected by middleware JWT validation

## 10. Input Validation

All server actions that accept user data validate with Zod schemas before processing:

- **Blog posts:** title (max 100K chars), content (max 100K chars), slug (max 200), tags (max 20 tags, 50 chars each)
- **Projects:** title/description (max 50K chars), slug (max 200), tech_stack (max 30 items), URLs validated with `z.string().url()`
- **Skills:** name (max 100K chars), description (max 100K), proficiency (0–100), category (max 100)
- **Services:** title (max 100K), description (max 100K), icon (max 100)
- **Testimonials:** clientName (max 100K), content (max 100K), rating (1–5)
- **Site config:** Global (siteTitle max 100), About (name/title/introduction validated), Hero, Contact — all sections validated
- **Contact form:** name (2–100 chars), email (max 254, valid format), message (10–5000 chars)
- **Backup restore:** JSON structure validated with Zod before processing

---

## 11. Localization

| Language | Code | Direction | Status |
|---|---|---|---|
| English | en | LTR | Default |
| Arabic | ar | RTL | Full support |
| German | de | LTR | Full support |

- Static UI translations in `messages/{locale}.json`
- Dynamic content (projects, blog, skills, etc.) stored with `{ en, ar, de }` fields
- AI auto-translation via an OpenAI-compatible provider when saving content
- Content fallback: if localized field is empty, falls back to English
- Translation script: `npm run translate:messages` for static UI strings

---

## 12. Fonts & Theming

- **Public site:** Inter (Latin) + IBM Plex Sans Arabic (Google Fonts)
- **Admin panel:** Geist + Geist Mono
- **Default theme:** Light
  - Background: `#ffffff`
  - Surface: `#f5f5f7`
  - Text: `#1d1d1f` (muted `#6e6e73`)
  - Accent: `#0071e3`
- **Dark theme** (via the theme toggle): background `#000000`, surface `#1d1d1f`, text `#f5f5f7` (muted `#a1a1aa`), accent `#0a84ff`

---

## 13. Port Configuration

| Service | Port | Purpose |
|---|---|---|
| Next.js App | 80 | Web application |
| MongoDB | 27017 | Database |
