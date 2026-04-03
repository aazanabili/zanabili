# Professional Portfolio & Blog

A modern, full-stack multilingual Portfolio and Blog application built with **Next.js 16**, featuring a complete Admin Panel, Internationalization (i18n), 3D visuals, and Docker deployment.

## Features

- **Tech Stack**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, MongoDB (Mongoose).
- **Internationalization**: Full support for 3 languages (English, Arabic, German) with RTL support using `next-intl`.
- **Admin Panel**: Comprehensive dashboard to manage:
  - **Projects**: Create, edit, and localized projects with drag-and-drop reordering.
  - **Blog Posts**: Rich text editing with Tiptap, media management.
  - **Services**: Manage professional services offered.
  - **About Me**: Update personal information and bio.
  - **Skills**: Manage technical skills with proficiency levels.
  - **Social Links**: Configure social media profiles.
  - **Messages**: View and manage contact form submissions.
  - **Settings**: Global config, backup/restore, password change.
- **AI Translation**: Auto-translate content between languages via Google Gemini.
- **3D Visuals**: Interactive Three.js backgrounds and hero sections.
- **Security**: JWT auth, rate limiting, security headers, input sanitization.
- **Docker**: Full containerization with Docker Compose (app + MongoDB).

---

## Quick Start

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/) installed

### 1. Clone and Configure

```bash
git clone <your-repo-url> portfolio
cd portfolio
cp .env.example .env
```

Edit `.env` with your values:

```env
MONGO_USERNAME=admin
MONGO_PASSWORD=your_strong_password_here
ADMIN_SECRET=your_random_32char_jwt_secret
ADMIN_PASSWORD=your_admin_password
ADMIN_EMAIL=your@email.com
NEXT_PUBLIC_BASE_URL=http://localhost:3004
# Optional:
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASS=your_app_password
GEMINI_API_KEY=your_gemini_api_key
```

### 2. Build and Start

```bash
docker compose up -d --build
```

### 3. Open

- **Website**: [http://localhost:3004](http://localhost:3004)
- **Admin Panel**: [http://localhost:3004/admin](http://localhost:3004/admin)

---

## Deploy on Server

```bash
# 1. Copy project to server
scp -r ./portfolio user@your-server-ip:/home/user/portfolio
# or clone with git on the server

# 2. SSH into server
ssh user@your-server-ip

# 3. Install Docker (if not installed)
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
# Log out and back in for group changes to take effect

# 4. Go to project and configure
cd portfolio
cp .env.example .env
nano .env   # Fill in your production values
            # Set NEXT_PUBLIC_BASE_URL=https://your-domain.com

# 5. Build and start
docker compose up -d --build

# 6. Verify everything is running
docker compose ps
docker compose logs -f app
```

Your site is now live at `http://your-server-ip:3004`

---

## Run Locally (with Docker)

```bash
# 1. Create env file
cp .env.example .env
# Edit .env (defaults work for basic local testing)

# 2. Build and start
docker compose up -d --build

# 3. Open browser
# App:    http://localhost:3004
# Admin:  http://localhost:3004/admin
```

---

## Run Locally (without Docker, dev mode)

```bash
# 1. Install dependencies
npm install

# 2. Start MongoDB (use Docker just for the database)
docker compose up -d mongodb

# 3. Create env file
cp .env.example .env
# Set: MONGODB_URI=mongodb://admin:changeme@localhost:27017/portfolio?authSource=admin

# 4. Run dev server
npm run dev

# App at http://localhost:3004
```

---

## Docker Commands Cheat Sheet

| Task | Command |
|---|---|
| **Start everything** | `docker compose up -d` |
| **Start + rebuild** | `docker compose up -d --build` |
| **Stop everything** | `docker compose down` |
| **Restart app only** | `docker compose restart app` |
| **Rebuild after code change** | `docker compose build app; docker compose up -d app` |
| **View app logs** | `docker compose logs -f app` |
| **View DB logs** | `docker compose logs -f mongodb` |
| **Check status** | `docker compose ps` |
| **Enter app container** | `docker exec -it portfolio-app sh` |
| **Enter MongoDB shell** | `docker exec -it portfolio-mongodb mongosh -u admin -p` |
| **Backup database** | `docker exec portfolio-mongodb mongodump --archive --gzip -u admin -p yourpass --authenticationDatabase admin > backup.gz` |
| **Restore database** | `docker exec -i portfolio-mongodb mongorestore --archive --gzip -u admin -p yourpass --authenticationDatabase admin < backup.gz` |

---

## Project Structure

```
portfolio/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── [locale]/           # Public pages (en, ar, de)
│   │   ├── admin/              # Admin panel (not localized)
│   │   └── api/                # API routes
│   ├── backend/
│   │   ├── actions/            # Server Actions (CRUD, auth, AI, backup)
│   │   ├── lib/                # DB, auth, session, rate-limit, upload
│   │   └── models/             # Mongoose schemas
│   ├── frontend/
│   │   ├── components/         # UI, 3D, admin, blog components
│   │   └── lib/                # Utilities
│   ├── localization/           # next-intl config
│   └── middleware.ts           # Auth guard + i18n routing
├── messages/                   # Translation files (en, ar, de)
├── uploads/                    # User-uploaded media (Docker volume)
├── Dockerfile                  # Multi-stage build
├── docker-compose.yml          # Full stack (app + MongoDB)
├── .env.example                # Environment variable template
├── prd.md                      # Product Requirements Document
└── package.json
```

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `MONGO_USERNAME` | Yes | MongoDB root username |
| `MONGO_PASSWORD` | Yes | MongoDB root password |
| `ADMIN_SECRET` | Yes | JWT signing secret (min 32 chars) |
| `ADMIN_PASSWORD` | Yes | Fallback admin password |
| `ADMIN_EMAIL` | Yes | Admin notification email |
| `NEXT_PUBLIC_BASE_URL` | Yes | Public URL (for SEO, sitemap) |
| `SMTP_HOST` | No | SMTP server hostname |
| `SMTP_PORT` | No | SMTP server port (default: 587) |
| `SMTP_USER` | No | SMTP username |
| `SMTP_PASS` | No | SMTP password |
| `GEMINI_API_KEY` | No | Google Gemini API key for AI translation |

---

## Legacy Deployment (without Docker)

### Using PM2 (Production)

```bash
npm install pm2 -g
npm run build
pm2 start npm --name "my-portfolio" -- run start
pm2 save
pm2 startup
```

**Monitoring:**
- Status: `pm2 monit`
- Logs: `pm2 logs my-portfolio`

### Using Screen (Manual)

```bash
screen -S portfolio
npm run start
# Detach: Ctrl+A then D
# Re-attach: screen -r portfolio
# List: screen -ls
# Kill: screen -X -S portfolio quit
```

---

## Reconstruction Prompt (For Future AI)

> **Objective**: Build a high-performance, multilingual Personal Portfolio & Blog with a custom Admin Dashboard.
>
> **Technology Stack**:
> - **Core**: Next.js 16+ (App Router), React 19, TypeScript.
> - **Styling**: Tailwind CSS v4, Framer Motion, GSAP, Radix UI.
> - **3D/Graphics**: @react-three/fiber, @react-three/drei, Three.js.
> - **Database**: MongoDB (Mongoose).
> - **Internationalization**: `next-intl` (Languages: English, Arabic, German).
> - **Forms & Validation**: React Hook Form, Zod.
> - **Editor**: Tiptap (Rich Text for Blog).
> - **Auth**: `jose` (JWT direct handling) with secure HTTP-only cookies.
>
> **Architecture Overview**:
> - `src/app/[locale]`: All public pages localized.
> - `src/backend`: Contains `models/` (Mongoose), `actions/` (Server Actions), `lib/` (DB connection).
> - `src/frontend`: Contains `components/` (UI, 3D scenes).
> - `src/middleware.ts`: Handles i18n routing and Admin protection/redirection.
>
> **Database Schemas**:
> 1. **Project**: `title` (localized), `description` (localized), `slug`, `tech_stack` (array), `image` (url), `repo_url`, `live_url`, `isPinned`, `order`.
> 2. **Skill**: `name` (localized), `image`, `proficiency` (0-100), `isPinned`.
> 3. **BlogPost**: `title` (localized), `content` (localized HTML), `slug`, `tags`, `published`.
> 4. **SiteConfig**: A singleton model for dynamic Hero text, SEO settings, and Social links.
>
> **Key Features**:
> 1. **Admin Panel** (`/admin`): Secure Login, CRUD with drag-and-drop, AI auto-translation, Tiptap rich text editor.
> 2. **Public Portfolio**: Interactive 3D backgrounds, Spotlight Cards, Framer Motion animations, Neon dark theme.
> 3. **Localization**: Content fallback (if AR is empty, show EN), RTL support for Arabic.
> 4. **Docker**: Multi-stage Dockerfile, docker-compose with app + MongoDB + healthcheck.
