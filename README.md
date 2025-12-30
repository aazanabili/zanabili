# Professional Portfolio & Blog

This is a modern, full-stack Portfolio and Blog application built with **Next.js 15**, featuring a robust Admin Panel, Internationalization (i18n), and a polished UI.

## Features

- **Tech Stack**: Next.js 15 (App Router), TypeScript, Tailwind CSS, MongoDB (Mongoose).
- **Internationalization**: Full support for multiple languages (starting with Arabic and English) using `next-intl`.
- **Admin Panel**: Comprehensive dashboard to manage:
  - **Projects**: Create, edit, and localized projects.
  - **Blog Posts**: Rich text editing with TinyMCE, media management.
  - **Services**: Manage professional services offered.
  - **About Me**: Update personal information and bio.
  - **Skills**: Manage technical skills.
  - **Social Links**: Configure social media profiles.
- **Security**: Secure authentication for admin access.
- **UI/UX**: Responsive design, dark/light mode support, and smooth animations found in `src/frontend/components/ui`.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Server Management (Deployment)

### 1. Using Screen (Simple Manual Method)

Use `screen` to keep your server running in the background, even after you disconnect from SSH.

**Start a new session:**
```bash
screen -S portfolio
```
Inside this screen, run your start command (e.g., `npm run start` or `npm run dev`).

**Detach from session (Keep it running):**
- Press `Ctrl + A`
- Then press `D`
- You will be returned to your main terminal, and the server keeps running.

**Restore the session (Re-attach):**
If you disconnect and come back days later:
```bash
screen -r portfolio
```
This brings you back to the running server terminal.

---

### 2. Using PM2 (Recommended for Production)

PM2 is a production process manager for Node.js. It keeps your app alive forever and reloads it without downtime.

**Install PM2:**
```bash
npm install pm2 -g
```

**Build and Start:**
It is recommended to build the project for production first:
```bash
npm run build
```

**Start with PM2:**
```bash
pm2 start npm --name "my-portfolio" -- run start
```

**Save Process List:**
To ensure the app restarts after a server reboot:
```bash
pm2 save
pm2 startup
```
(Follow the instructions output by `pm2 startup` to copy/paste the sudo command).

**Monitoring & Logs:**
- Monitor status: `pm2 monit`
- View logs: `pm2 logs my-portfolio`