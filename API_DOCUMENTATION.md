# Portfolio Backend API Documentation

This project uses **Next.js Server Actions** as its backend API layer. All actions are located in `src/backend/actions`.

---

## Table of Contents
1. [Authentication](#authentication)
2. [Blog](#blog)
3. [Projects](#projects)
4. [Skills](#skills)
5. [Services](#services)
6. [Contact & Messages](#contact--messages)
7. [Site Configuration](#site-configuration)
8. [Utilities](#utilities)

---

## Authentication
**Path:** `src/backend/actions/auth.ts`

### `loginAdmin`
- **Function:** Authenticates the administrator and sets a session cookie.
- **Usage:** `loginAdmin(formData: FormData)`
- **Example:**
```typescript
import { loginAdmin } from "@/backend/actions/auth";

// Inside a form action or client component
const result = await loginAdmin(formData);
if (result?.error) console.error(result.error);
```

### `logoutAdmin`
- **Function:** Deletes the admin session and redirects to the login page.
- **Usage:** `logoutAdmin()`
- **Example:**
```typescript
import { logoutAdmin } from "@/backend/actions/auth";

await logoutAdmin();
```

### `changeAdminPassword`
- **Function:** Updates the admin password in the database.
- **Usage:** `changeAdminPassword(formData: FormData)`
- **Example:**
```typescript
// Requires: oldPassword, newPassword, confirmPassword in FormData
const result = await changeAdminPassword(formData);
```

---

## Blog
**Path:** `src/backend/actions/blog.ts`

### `getPosts`
- **Function:** Fetches blog posts with pagination and filtering.
- **Usage:** `getPosts({ limit, offset, publishedOnly })`
- **Example:**
```typescript
const posts = await getPosts({ limit: 5, publishedOnly: true });
```

### `createPost`
- **Function:** Creates a new blog post with automatic translation for localized fields.
- **Usage:** `createPost(formData: FormData)`
- **Example:**
```typescript
// FormData should contain title[en], content[en], tags, coverImage, etc.
const result = await createPost(formData);
```

---

## Projects
**Path:** `src/backend/actions/projects.ts`

### `getProjects`
- **Function:** Retrieves all projects from the database.
- **Usage:** `getProjects()`

### `addProject`
- **Function:** Adds a new project, handles image uploads and field translations.
- **Usage:** `addProject(data: any)`

---

## Skills
**Path:** `src/backend/actions/skills.ts`

### `getSkills`
- **Function:** Retrieves all skills.
- **Usage:** `getSkills()`

---

## Services
**Path:** `src/backend/actions/services.ts`

### `getServices`
- **Function:** Retrieves all services sorted by creation date.
- **Usage:** `getServices()`

---

## Contact & Messages
**Paths:** `src/backend/actions/contact.ts`, `src/backend/actions/messages.ts`

### `sendContactEmail`
- **Function:** Validates and saves a contact form submission to the database.
- **Usage:** `sendContactEmail(data: ContactFormValues)`

### `getMessages`
- **Function:** Fetches all contact form submissions (Admin only).
- **Usage:** `getMessages()`

### `toggleReadStatus`
- **Function:** Marks a message as read or unread.
- **Usage:** `toggleReadStatus(id: string, currentStatus: boolean)`

---

## Site Configuration
**Path:** `src/backend/actions/site-config.ts`

### `getSiteConfig`
- **Function:** Retrieves configuration for a specific section (e.g., 'hero', 'about').
- **Usage:** `getSiteConfig(section: string)`

### `updateSiteConfig`
- **Function:** Updates configuration and auto-translates localized fields.
- **Usage:** `updateSiteConfig(section: string, content: any)`

---

## Utilities
**Paths:** `src/backend/actions/ai.ts`, `src/backend/actions/home.ts`

### `uploadImage`
- **Function:** Handles standalone image uploads (e.g., from the Tiptap editor).
- **Usage:** `uploadImage(formData: FormData)`

### `getPublicData`
- **Function:** Aggregates skills and projects for the landing page.
- **Usage:** `getPublicData(locale: string)`
