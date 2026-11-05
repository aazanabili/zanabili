# Professional Portfolio & Blog

A modern, full-stack multilingual Portfolio and Blog application built with **Next.js 16**, featuring a complete Admin Panel, Internationalization (i18n), a light-first design system with optional dark mode, and Docker deployment.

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
- **AI Translation**: Auto-translate content between languages via an OpenAI-compatible AI provider (default OpenCode Go; any `chat/completions` endpoint works, e.g. Ollama, MiniMax, OpenRouter).
- **Motion & Depth**: Framer Motion scroll reveals and CSS gradient backdrops — no WebGL/3D runtime.
- **Security**: JWT auth (httpOnly + SameSite=Strict), rate limiting (login + contact), Zod input validation on all CRUD, DOMPurify XSS sanitization, CSP headers.
- **Docker**: Full containerization with Docker Compose (app + MongoDB).
- **Deploy Script**: One-command deployment and updates via `deploy.sh`.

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
NEXT_PUBLIC_BASE_URL=http://localhost
# Optional:
RESEND_API_KEY=your_resend_api_key
# AI translation — any OpenAI-compatible provider (OpenCode Go, Ollama, MiniMax, ...)
AI_PROVIDER_URL=https://opencode.ai/zen/go/v1   # e.g. http://localhost:11434/v1 for Ollama
AI_MODEL=deepseek-v4.1-flash
AI_API_KEY=your_api_key                         # optional for local providers
```

### 2. Build and Start

```bash
chmod +x deploy.sh
./deploy.sh
```

### 3. Open

- **Website**: [http://localhost](http://localhost)
- **Admin Panel**: [http://localhost/admin](http://localhost/admin)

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

# 4. Go to project and deploy
cd portfolio
chmod +x deploy.sh
./deploy.sh
# First run: creates .env from template, tells you to edit it
nano .env   # Fill in your production values
            # Set NEXT_PUBLIC_BASE_URL=https://your-domain.com
./deploy.sh
# Second run: validates .env, builds, and starts everything
```

Your site is now live at `http://your-server-ip`

### Update on Server

After pushing new code, just SSH in and run:

```bash
cd portfolio
./deploy.sh            # pulls latest code, rebuilds, restarts
```

---

## deploy.sh Commands

The `deploy.sh` script handles deployment, updates, and maintenance:

| Command | What it does |
|---|---|
| `./deploy.sh` | Deploy or update (pull code + build + start) |
| `./deploy.sh --rebuild` | Force full rebuild without Docker cache |
| `./deploy.sh --down` | Stop all containers |
| `./deploy.sh --logs` | Show live logs (Ctrl+C to exit) |
| `./deploy.sh --status` | Show container status + last 20 log lines |
| `./deploy.sh --backup` | Backup database to timestamped `.gz` file |
| `./deploy.sh --restore backup.gz` | Restore database from a backup file |

What `./deploy.sh` does on each run:
1. Checks Docker is installed
2. Creates `.env` from template if missing (and stops for you to edit it)
3. Validates that default passwords have been changed
4. Pulls latest code from git (if repo, and no uncommitted changes)
5. Builds the Docker image
6. Starts all services (waits for MongoDB health check)
7. Verifies the app is responding

---

## Run Locally (with Docker)

```bash
# 1. Create env file
cp .env.example .env
# Edit .env with your values

# 2. Deploy
chmod +x deploy.sh
./deploy.sh

# App:    http://localhost
# Admin:  http://localhost/admin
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

# App at http://localhost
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
│   │   ├── components/         # UI, motion, home, admin, blog components
│   │   └── lib/                # Utilities
│   ├── localization/           # next-intl config
│   └── middleware.ts           # Auth guard + i18n routing
├── messages/                   # Translation files (en, ar, de)
├── uploads/                    # User-uploaded media (Docker volume)
├── deploy.sh                   # One-command deploy and update script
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
| `ADMIN_SECRET` | Yes | JWT signing secret (min 32 chars, HS256) |
| `ADMIN_PASSWORD` | Yes | Fallback admin password |
| `ADMIN_EMAIL` | Yes | Admin notification email |
| `NEXT_PUBLIC_BASE_URL` | Yes | Public URL (for SEO, sitemap) |
| `RESEND_API_KEY` | No | Resend API key for contact-form email notifications |
| `EMAIL_FROM` | No | Sender address for outgoing email |
| `AI_PROVIDER_URL` | No | AI translation endpoint (default `https://opencode.ai/zen/go/v1`) |
| `AI_MODEL` | Yes | Model name for AI translation (e.g. `deepseek-v4.1-flash`) |
| `AI_API_KEY` | No | API key for AI translation (optional for local providers) |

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
> - **Styling**: Tailwind CSS v4, Framer Motion, Radix UI.
> - **Motion & Backgrounds**: Framer Motion reveals (`Reveal`, `SectionHeader`) and CSS gradients — no WebGL/3D runtime.
> - **Database**: MongoDB (Mongoose).
> - **Internationalization**: `next-intl` (Languages: English, Arabic, German).
> - **Forms & Validation**: React Hook Form, Zod.
> - **Editor**: Tiptap (Rich Text for Blog).
> - **Auth**: `jose` (JWT direct handling) with secure HTTP-only cookies.
>
> **Architecture Overview**:
> - `src/app/[locale]`: All public pages localized.
> - `src/backend`: Contains `models/` (Mongoose), `actions/` (Server Actions), `lib/` (DB connection).
> - `src/frontend`: Contains `components/` (UI, motion primitives, home sections).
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
> 2. **Public Portfolio**: Spotlight Cards, Framer Motion reveals, a light-first theme with optional dark mode.
> 3. **Localization**: Content fallback (if AR is empty, show EN), RTL support for Arabic.
> 4. **Docker**: Multi-stage Dockerfile, docker-compose with app + MongoDB + healthcheck.
