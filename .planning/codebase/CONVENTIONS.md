# Coding Conventions

**Analysis Date:** 2026-06-17

## Naming Patterns

**Files:**
- React components: PascalCase with `.tsx` extension — `ContactForm.tsx`, `BlogManager.tsx`, `NavbarContainer.tsx`
- Server actions: kebab-case with `.ts` — `site-config.ts`, `blog.ts`, `services.ts`
- Libraries/utilities: kebab-case with `.ts` — `rate-limit.ts`, `translation-service.ts`, `sanitize.ts`
- Mongoose models: PascalCase with `.ts` — `BlogPost.ts`, `Skill.ts`, `SiteConfig.ts`
- Next.js pages: `page.tsx`, `layout.tsx`, `route.ts` (App Router conventions)

**Functions:**
- camelCase for all function declarations — `generateSlug()`, `reorderPosts()`, `validateContent()`, `sanitizeContent()`
- Async functions marked explicitly with `async` keyword
- Server actions prefixed with CRUD verbs — `getPosts()`, `createPost()`, `updatePost()`, `deletePost()`, `addProject()`, `togglePostPin()`

**Variables:**
- camelCase — `coverImageFile`, `socialProofStats`, `isSubmitting`, `hasUnsavedChanges`
- Hungarian-style for some boolean states — `isPinned`, `isRead`, `isPublished`
- Event handler names: `handleXxx` pattern — `handleDragEnd`, `handleTogglePin`, `handleDelete`, `handleSaveOrder`

**Types/Interfaces:**
- Mongoose document interfaces: `I` prefix — `IBlogPost`, `IProject`, `IService`, `ISkill`, `ITestimonial`, `IContactLog`, `ISiteConfig`, `IServiceCatalog`, `IServiceCategory`, `IServiceItem`
- Sub-interfaces for subdocuments use descriptive names without `I` — `MongooseCache`, `ErrorBoundaryProps`, `ErrorBoundaryState`
- Zod schema variables: PascalCase — `BlogPostSchema`, `ServiceSchema`, `BackupSchema`, `GlobalConfigSchema`
- Localized string Zod schemas: camelCase — `localizedString`, `LocalizedString` (inconsistent — see `blog.ts` line 11 vs `services.ts` line 10)
- Component props: `{ComponentName}Props` — `BlogManagerProps`

## Code Style

**Formatting:**
- No dedicated formatter configured (no `.prettierrc`, no `biome.json`)
- Indentation: 4 spaces in `.ts` files, 2 spaces in `.tsx` component files (inconsistent)
- Trailing commas: mixed usage
- Semicolons: present in most `.tsx` UI components, inconsistent in server action `.ts` files
- Quote style: double quotes predominant in UI components (`"use client"`), single quotes in backend `.ts` files (`'server-only'`), mixed in component files

**Linting:**
- Tool: ESLint with `eslint-config-next` (core-web-vitals + typescript configs)
- Config file: `eslint.config.mjs` (flat config format)
- Custom rules:
  - `@typescript-eslint/no-explicit-any`: **off** — `any` is explicitly allowed
  - `@typescript-eslint/no-unused-vars`: **warn** — unused variables produce warnings, not errors
- Run command: `npm run lint`

**TypeScript:**
- Config: `tsconfig.json` — strict mode enabled, ES2022 target, bundler module resolution
- Path alias: `@/*` → `./src/*`
- No dedicated typecheck script — rely on `npm run build` and IDE

## Import Organization

**Order (observed pattern):**
1. Framework/runtime imports (`"use server"`, React, Next.js)
2. Auth/security imports (`requireAuth`, `rateLimit`)
3. Database imports (`dbConnect`, Mongoose models)
4. Utility/service imports (translation, upload, sanitize)
5. Zod validation imports
6. Revalidation (`revalidatePath` from `next/cache`)
7. Mid-file imports (less common but present — e.g., `blog.ts` line 61, line 208)

**Path Aliases:**
- `@/backend/lib/*` — server-side libraries
- `@/backend/models/*` — Mongoose models
- `@/backend/actions/*` — server actions
- `@/frontend/components/*` — React components
- `@/frontend/components/ui/*` — shadcn/ui components
- `@/frontend/lib/*` — client utilities
- `@/frontend/lib/validations/*` — Zod validation schemas

**Server-only imports:**
- Backend libraries use `import 'server-only'` directive — `db.ts`, `auth.ts`, `session.ts`, `rate-limit.ts`, `upload.ts`, `translation-service.ts`
- Server actions use `"use server"` directive at file top

## Error Handling

**Server Action Pattern (primary):**
```typescript
export async function someAction(id: string, data: any) {
    await requireAuth();  // Always first for protected actions
    try {
        await dbConnect();
        // ... business logic ...
        revalidatePath("/admin");
        return { success: true, result: /* data */ };
    } catch (error) {
        console.error("Error doing X:", error);
        return { success: false, error: "Failed to do X" };
    }
}
```

**ZodError Pattern (used in services.ts, projects.ts):**
```typescript
} catch (error: any) {
    if (error instanceof z.ZodError) {
        return { success: false, error: error.issues.map(e => e.message).join(", ") };
    }
    // ...
}
```
Note: Uses `error.issues` (Zod v4), NOT `error.errors` (Zod v3).

**Contact Form Pattern (safeParse):**
```typescript
const result = contactFormSchema.safeParse(data);
if (!result.success) {
    if (process.env.NODE_ENV === "development") {
        console.error("Validation error:", result.error);
    }
    return { success: false, error: "Invalid data" };
}
```

**Auth failure:** `requireAuth()` calls `redirect('/admin/login')` — does not return an error object, throws to redirect.

**Rate limit failure:** Throws `"Too many requests"` error which callers catch and return as `{ error: "..." }`.

**Translation failure:** Falls back to original text silently (best-effort).

**Edge cases:**
- Empty/null input: guarded at function top (`if (!html) return "";`, `if (!text || !text.trim()) return "";`)
- Missing MongoDB: sitemap catches `MongooseServerSelectionError` and falls back to static routes

## Logging

**Framework:** `console` (no structured logging library)

**Patterns:**
- Errors: `console.error("Error description:", error)` — prefixing with category like `[Security]`, `[Server]`, `[Translation Error]`
- Warnings: `console.warn("...")` — for non-critical issues (missing API key, validation warnings)
- Info: `console.log("...")` — for translation progress, chunk processing counts
- Debug logs use environment-gated logs in development only

## Comments

**When to Comment:**
- Step-by-step numbered comments for multi-step processes: `// 1. Validation`, `// 2. Sanitization (XSS Prevention)`, `// 3. Assemble`
- Section separators: `// --- Site Config ---`, `// --- Services ---`
- Explanatory comments for non-obvious logic: `// Force re-compilation of the model in development`
- Security annotations: `// Strict RBAC: Must be present, valid, and have 'admin' role`
- Commented-out code preserved with explanations: `// const HeroGeometry = dynamic(...)`

**JSDoc/TSDoc:**
- Limited usage — only on key shared functions (`translateText`, `translateHtml`, `translateLocalizedField`, `translateObject`)
- Not consistently applied across all exported functions

## Function Design

**Size:** Most functions are compact (under 50 lines). Large functions exist in admin manager components (e.g., `BlogManager.tsx` ~350 lines) and translation service (chunking logic ~100 lines per function).

**Parameters:**
- Object parameters for optional/named args with destructured defaults:
  ```typescript
  export async function getPosts({
      limit = 10,
      offset = 0,
      publishedOnly = false,
  }: {
      limit?: number;
      offset?: number;
      publishedOnly?: boolean;
  } = {})
  ```
- `FormData` for mutation server actions
- Pagination/ordering via `limit`/`offset` pattern

**Return Values:**
- Server actions: uniform `{ success: boolean, error?: string, [data]?: any }` object
- Read actions: plain data objects or `null` for not-found
- Mongoose models: `JSON.parse(JSON.stringify(data))` to serialize lean objects
- Translation: returns input unchanged on failure (fallback pattern)

## Module Design

**Exports:**
- Mongoose models: `export default` the model, `export interface I...` the document interface
- UI components: named exports of both component and variants — `export { Button, buttonVariants }`
- shadcn/ui components: `export function ComponentName` or `export class ComponentName`
- Server actions: all named `export async function`
- Lib utilities: `export default` for a primary function, named exports for helpers

**Barrel Files:**
- Not used — imports target specific files directly

## React Component Patterns

**Server Components (default in App Router):**
- Async page components that fetch data directly via server actions
- Import and compose client components as needed
- `generateMetadata()` for per-page SEO

**Client Components:**
- `"use client"` directive at file top
- `useState`/`useEffect` for local state
- `useForm` from react-hook-form with Zod resolver for forms
- Optimistic updates for drag-and-drop, toggles
- `useRouter` for refresh after mutations

## State Management

- **Server state:** MongoDB via Mongoose, fetched through server actions
- **Form state:** react-hook-form with zodResolver
- **UI state:** React `useState`/`useEffect` in client components
- **Auth state:** HTTP-only JWT cookie (`admin_session`), verified server-side
- **i18n state:** next-intl routing, `useLocale()`, `getLocale()`
- **Theme:** next-themes for dark/light mode

## Tailwind CSS Patterns

- CSS variables for theming (`cssVariables: true` in `components.json`)
- `class-variance-authority` for component variants
- `cn()` utility (`clsx` + `tailwind-merge`) for conditional classes
- Custom accent colors referenced via theme tokens (primary, secondary, accent, destructive)
- Responsive breakpoints: `md:`, `lg:`
- Motion: `transition-all duration-300`, `group-hover:` patterns

---

*Convention analysis: 2026-06-17*
