# Codebase Concerns

**Analysis Date:** 2026-06-17

## Tech Debt

### No Automated Testing
- Issue: Zero test framework configured. No unit tests, integration tests, or E2E tests exist. The project relies entirely on `npm run build` for type checking and manual QA.
- Files: `package.json` (no test script), no `jest.config.*`, `vitest.config.*`, or `playwright.config.*` found anywhere
- Impact: Every change risks regressions. Refactors are dangerous. Admin CRUD operations, auth flow, contact form, backup/restore, and translation service are all untested.
- Fix approach: Add Vitest for unit/integration tests co-located with source files. Add Playwright for critical path E2E (login, blog CRUD, contact form). Start with `src/backend/actions/` server action tests and `src/backend/lib/auth.ts` auth tests.

### Heavy Reliance on `any` Type
- Issue: ESLint rule `@typescript-eslint/no-explicit-any` is `off`. `any` is used extensively in server action parameters (`addSkill(data: any)` in `src/backend/actions/skills.ts:33`), error catches (`catch (error: any)`), and data transformations (e.g., `const data: any = BlogPostSchema.parse(rawData)` in `src/backend/actions/blog.ts:85`). The `SessionPayload` interface in `src/backend/lib/session.ts:18` uses `[key: string]: any`.
- Files: All action files (`src/backend/actions/*.ts`), multiple frontend components, models with `content: Schema.Types.Mixed` / `content: any` in `src/backend/models/SiteConfig.ts:5`
- Impact: TypeScript provides no safety net for these areas. Invalid data shapes can flow through the system undetected until runtime crashes.
- Fix approach: Replace `any` with explicit types. Use `unknown` for truly dynamic data with runtime Zod validation. Consider re-enabling the ESLint rule as `warn` and incrementally fixing.

### `JSON.parse(JSON.stringify())` Serialization Anti-Pattern
- Issue: Mongoose documents are serialized to plain objects via `JSON.parse(JSON.stringify(...))` in 17 locations. Mongoose provides `.toObject()` and `.toJSON()` methods that are more efficient and preserve Date types.
- Files: `src/backend/actions/skills.ts:30`, `src/backend/actions/projects.ts:40,54`, `src/backend/actions/messages.ts:12`, `src/backend/actions/blog.ts:51,58,116,181`, `src/backend/actions/services.ts:30`, `src/backend/actions/service-catalog.ts:31,42`, `src/backend/actions/site-config.ts:15,145`, `src/backend/actions/testimonials.ts:37`, `src/backend/actions/home.ts:17-19`
- Impact: Brittle serialization — Date objects become strings, losing type information. Slight performance cost from unnecessary double conversion.
- Fix approach: Replace with `.toObject()` or `.toJSON()` from Mongoose, or use a shared `serializeDocument()` utility. Handle Date serialization explicitly.

### Model Recompilation Anti-Pattern in Development
- Issue: Multiple Mongoose models use `delete mongoose.models.X` in non-production to force recompilation on hot reload. This works around Next.js hot module replacement issues but can cause stale schemas and subtle bugs.
- Files: `src/backend/models/BlogPost.ts:50-51`, `src/backend/models/Project.ts:44-45`, `src/backend/models/SiteConfig.ts:22-23`, `src/backend/models/Service.ts:36-37`, `src/backend/models/Skill.ts:45-46`, `src/backend/models/ServiceCatalog.ts:59-60`
- Impact: During development, schema changes may not be picked up correctly. In production, the code path differs (no delete), meaning dev and prod behave differently for model registration.
- Fix approach: Use the standard Next.js Mongoose pattern with `global.mongoose` caching (already used in `src/backend/lib/db.ts`). Ensure all models follow the same `mongoose.models.X || mongoose.model(...)` pattern without conditional deletion.

### Inconsistent Model Naming/Versioning
- Issue: Models use inconsistent naming: `Project_v2` (`src/backend/models/Project.ts:48`), `Skill_v3` (`src/backend/models/Skill.ts:50`), `ContactLog_v2` (`src/backend/models/ContactLog.ts:22`) vs unversioned `BlogPost` (`src/backend/models/BlogPost.ts:55`), `Service`, `SiteConfig`.
- Impact: Suggests schema migrations were done incrementally. Version suffixes in code but collection names may not match, causing confusion about which MongoDB collection holds the data.
- Fix approach: Standardize on unversioned model names. Use MongoDB collection name option explicitly if needed. Run a migration to consolidate any old collections.

### Stale Debug Logging in Production Code
- Issue: 15+ `console.log()` calls remain in server action and library code. Although `next.config.ts:8` has `removeConsole: process.env.NODE_ENV === 'production'`, these add noise during development and some log internal state details.
- Files: `src/backend/actions/projects.ts:102,104,108,187,189,193`, `src/backend/actions/messages.ts:19,32`, `src/backend/actions/ai.ts:33`, `src/backend/lib/translation-service.ts:84,100,302,318,417`
- Impact: Development console noise. Some messages expose internal state (e.g., translate character counts). In production with `removeConsole`, these are silently stripped so they provide no operational value either way.
- Fix approach: Replace `console.log` with a proper logger (e.g., `pino` or structured `console.debug`) that can be controlled by log level. Remove verbose translation progress logs.

### Large Monolithic Components
- Issue: Several admin components exceed 200+ lines and combine UI, state management, and business logic.
- Files: `src/frontend/components/admin/shared/RichTextEditor.tsx` (478 lines), `src/frontend/components/admin/about/AboutManager.tsx` (369 lines), `src/frontend/components/admin/blog/PostEditorDialog.tsx` (351 lines), `src/frontend/components/admin/blog/BlogManager.tsx` (332 lines), `src/frontend/components/admin/services/ServiceCatalogManager.tsx` (314 lines), `src/frontend/components/admin/projects/ProjectForm.tsx` (296 lines), `src/frontend/components/admin/AdminDashboardClient.tsx` (194 lines)
- Impact: Hard to test, hard to modify without breaking unrelated functionality. RichTextEditor in particular is a complex Tiptap integration with custom extensions, image resizing, YouTube embedding, and table support all in one file.
- Fix approach: Extract reusable hooks (`useRichTextEditor`, `useProjectForm`), separate toolbar from editor, extract table/YouTube/image extensions to dedicated files. Target components under 150 lines.

### Inconsistent DB Import Naming
- Issue: `src/backend/actions/blog.ts:5` imports as `import connectToDatabase from "@/backend/lib/db"` while all other action files use `import dbConnect from "@/backend/lib/db"`. Both refer to the same default export.
- Files: `src/backend/actions/blog.ts:5` vs `src/backend/actions/projects.ts:3`, `src/backend/actions/skills.ts:3`, etc.
- Impact: Confusion during maintenance. Incomplete refactor of blog actions.
- Fix approach: Rename to `dbConnect` consistently in blog.ts.

### Missing Translation Failure Handling in Actions
- Issue: `src/backend/actions/site-config.ts:132` and `src/backend/actions/service-catalog.ts:60-66` call `translateLocalizedField()` without try/catch, while `src/backend/actions/skills.ts:48-53` wraps translation in try/catch. Translation failures could block saves.
- Files: `src/backend/actions/site-config.ts:121-135`, `src/backend/actions/service-catalog.ts:59-66`, `src/backend/actions/testimonials.ts:51-53`
- Impact: If Gemini API is unavailable or returns invalid data during a site config update, the entire save operation may fail.
- Fix approach: Consistently wrap all translation calls in try/catch with best-effort semantics, matching the pattern in `src/backend/actions/skills.ts:48-53`.

## Security Considerations

### Backup Export Exposes Password Hashes
- Issue: `exportBackup()` in `src/backend/actions/backup.ts:37` includes `SiteConfig.find({}).lean()`, which exports the `section: 'security'` document containing `adminPasswordHash`. The backup JSON is sent to the authenticated admin client.
- Files: `src/backend/actions/backup.ts:28-58`
- Risk: If a backup JSON file is leaked (stored unencrypted, accidentally committed, shared), the bcrypt password hash is exposed, enabling offline cracking.
- Current mitigation: Backup action requires `requireAuth()` — only authenticated admins can export. The AGENTS.md warns "treat backup files as sensitive."
- Recommendations: Strip the `security` section from backup exports, or replace the password hash with a placeholder. Add a separate password export/import flow if needed for migration between environments.

### "DUMMY_KEY" Gemini API Fallback
- Issue: `src/backend/lib/translation-service.ts:14` creates `new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "DUMMY_KEY")` as a module-level instance. If `GEMINI_API_KEY` is unset at runtime, the client initializes with a non-functional key. Additionally, `getModel()` on line 21 creates a NEW `GoogleGenerativeAI` instance on every call.
- Files: `src/backend/lib/translation-service.ts:14,21`
- Risk: The dummy key could theoretically trigger a response from Google's API (unlikely but possible edge case). The real issue is silently failing translations without clear error to the admin user.
- Current mitigation: Warnings are logged at startup. Translation failures fall back to original text.
- Recommendations: Skip AI initialization entirely when `GEMINI_API_KEY` is missing. Return the original text immediately instead of attempting API calls. Create the `GoogleGenerativeAI` instance once and reuse it.

### In-Memory Rate Limiting
- Issue: `src/backend/lib/rate-limit.ts` uses `RateLimiterMemory` — rate limit state is stored in process memory and lost on server restart. The same `RateLimiterMemory` instance is reused for both login (line 15 in `src/backend/actions/auth.ts`) and contact form (line 26 in `src/backend/actions/contact.ts`).
- Files: `src/backend/lib/rate-limit.ts:4-7`
- Risk: In containerized deployment with auto-restart, rate limiting resets to zero. An attacker could trigger a restart (e.g., OOM) then resume brute-force attempts. The shared instance means contact form submissions could consume login rate limit budget.
- Current mitigation: None — this is by design using in-memory storage.
- Recommendations: Use separate `RateLimiterMemory` instances for login and contact form with different prefixes. For production, consider `RateLimiterRedis` or `RateLimiterMongo` for persistent rate limiting across restarts.

### Contact Form Stores Full IP Addresses Permanently
- Issue: `src/backend/models/ContactLog.ts:17` stores `ip_address` with no retention policy, no anonymization, and no user-facing privacy notice.
- Files: `src/backend/models/ContactLog.ts:17`, `src/backend/actions/contact.ts:38`
- Risk: GDPR/privacy compliance issue — IP addresses are personal data. No mechanism for data subject access requests or deletion.
- Current mitigation: None.
- Recommendations: Hash or truncate IP addresses (e.g., store only /24 subnet). Add a data retention policy (auto-delete after N days). Add privacy notice to contact form. Provide admin UI to purge old contact logs.

### CSP Allows localhost:8400 in Production
- Issue: `next.config.ts:56` includes `http://localhost:8400` in CSP `script-src` and `connect-src` directives for "impeccable live mode." This directive is applied to all routes including production.
- Files: `next.config.ts:56`
- Risk: In production, a localhost allow rule is ineffective (no browser would connect to it) but unnecessarily widens the CSP. Minor security hygiene issue.
- Recommendations: Conditionally include `localhost:8400` only in development (`process.env.NODE_ENV !== 'production'`).

### File Serving Route Has No Content-Type Validation
- Issue: `src/app/api/uploads/[filename]/route.ts:27-35` determines content type solely from file extension. While upload itself restricts to image types (`src/backend/lib/upload.ts:16`), if a file somehow bypasses upload validation, it could be served with incorrect or dangerous MIME type.
- Files: `src/app/api/uploads/[filename]/route.ts:27-35`
- Risk: Low — upload validation is strict. But defense-in-depth is missing: the serving route doesn't re-validate file type.
- Recommendations: Add a file magic bytes check or restrict content types in the serving route. At minimum, default to `application/octet-stream` for unrecognized extensions instead of allowing arbitrary types.

### Session Persists After Password Change on DB Failure
- Issue: `src/backend/lib/auth.ts:40-44` — when `verifySession()` checks if the password was changed after session issuance, a DB connection failure skips the check (fail-open). The comment states: "Safer to allow if DB fails, to prevent lockout loop."
- Files: `src/backend/lib/auth.ts:40-44`
- Risk: If MongoDB is temporarily unavailable, sessions could remain valid after an admin password change. Low risk due to short session lifetime (1 day).
- Current mitigation: Sessions expire after 1 day. The password change action updates `lastPasswordReset` timestamp.
- Recommendations: Consider fail-closed with a retry mechanism, or cache the `lastPasswordReset` timestamp in the JWT payload itself at issuance time.

## Performance Bottlenecks

### Admin Dashboard Fetches All Data Without Pagination
- Issue: `src/app/admin/page.tsx:13-22` calls 8 separate database queries on every page load, fetching entire collections without pagination: `getSkills()`, `getProjects()`, `getMessages()`, `getPosts()`, `getServices()`, `getSiteConfig('about')`, `getServiceCatalog()`, `getTestimonials()`.
- Files: `src/app/admin/page.tsx:13-22`
- Impact: With 100+ blog posts, 50+ projects, and hundreds of contact messages, this page becomes slow. All data is serialized and sent to the client as initial props.
- Fix approach: Add pagination to `getMessages()` and `getPosts()`. Use React Server Components with streaming (Suspense boundaries) so the page renders progressively. Consider caching `getSiteConfig` and `getServiceCatalog` results.

### No Database Compound Indexes
- Issue: Mongoose schemas define no compound indexes. Common sort patterns like `.sort({ isPinned: -1, order: 1, createdAt: -1, _id: -1 })` in every read query (`src/backend/actions/projects.ts:39`, `src/backend/actions/blog.ts:44-46`, `src/backend/actions/skills.ts:29`, `src/backend/actions/services.ts:29`, `src/backend/actions/home.ts:12-14`) would benefit significantly from compound indexes.
- Files: All model files in `src/backend/models/`, all read queries in `src/backend/actions/`
- Impact: Collection scans on every page load. Under load with many documents, response times degrade linearly.
- Fix approach: Add compound indexes: `{ isPinned: -1, order: 1, createdAt: -1 }` on BlogPost, Project, Skill, Service. Add `{ isRead: 1, date: -1 }` on ContactLog.

### Sitemap Fetches Up to 1000 Posts
- Issue: `src/app/sitemap.ts:30` calls `getPosts({ limit: 1000, publishedOnly: true })` — for a blog with 1000 posts, this loads all post data into memory just to extract slugs and dates.
- Files: `src/app/sitemap.ts:30`
- Impact: Sitemap generation becomes slow at scale. Unnecessary data transfer (full post content, localized fields) when only slug and date are needed.
- Fix approach: Add a `getPostSlugs()` action that returns only `{ slug, updatedAt }` via projection. Use the same for projects.

### Three.js Background Runs on Every Frame
- Issue: `src/frontend/components/3d/ThreeBackground.tsx:77-102` runs `useFrame` callback on every animation frame, computing rotations and camera position even when the tab is not visible or the user has scrolled past the hero section. Also registers `mousemove` listener globally.
- Files: `src/frontend/components/3d/ThreeBackground.tsx:40-46,77-102`
- Impact: GPU/battery drain on mobile devices. Already mitigated by skipping on mobile (`src/frontend/components/3d/ThreeBackground.tsx:166`), but desktop users still pay the cost even when particles aren't visible.
- Fix approach: Use `useFrame` with `invalidateFrameloop` when component is not in viewport. Add `IntersectionObserver` to pause rendering when off-screen. Throttle mousemove handler with `requestAnimationFrame`.

### AdminDashboardClient Manages All State Client-Side
- Issue: `src/frontend/components/admin/AdminDashboardClient.tsx` receives all initial data as props (messages, skills, projects, posts, services, config, catalog, testimonials) and manages everything in `useState`. This means all collections' data lives in browser memory simultaneously.
- Files: `src/frontend/components/admin/AdminDashboardClient.tsx:42-50`
- Impact: Large memory footprint in browser. Slow initial render with all components mounting at once.
- Fix approach: Split admin dashboard into separate pages or use tabs that lazy-load data on selection. Use React Query / SWR for client-side caching instead of prop-drilling all data.

## Fragile Areas

### Translation Service Has Complex Chunking Logic
- Issue: `src/backend/lib/translation-service.ts` (431 lines) contains intricate HTML/text splitting, retry logic (up to 2 retries with word-count validation), temp file management, and multi-stage assembly. HTML chunking splits on closing tags then further sub-splits by `>` characters. A single edge case in chunking could silently produce corrupted translations.
- Files: `src/backend/lib/translation-service.ts:48-122` (text chunking), `src/backend/lib/translation-service.ts:218-340` (HTML chunking)
- Why fragile: No unit tests for chunking logic. HTML splitting regex `/(<\/(?:p|div|h[1-6]|ul|ol|li|blockquote|pre|table|section|article|tr|tbody|thead|th|td)>)/i` at line 221 doesn't cover all HTML5 elements. Nested structures could be split mid-tag.
- Safe modification: Add unit tests for chunking with real-world HTML inputs (nested divs, inline styles, malformed HTML). Test with Arabic and German outputs for word-count validation edge cases.
- Test coverage: Zero — no tests exist.

### No Error Boundary in Admin Dashboard
- Issue: `src/app/admin/page.tsx:13-22` calls 8 server actions. If any single action throws (e.g., MongoDB connection failure), the entire admin dashboard returns a 500 error. Only `getTestimonials()` has a `.catch(() => [])` fallback.
- Files: `src/app/admin/page.tsx:13-22`
- Why fragile: A single collection's query failure blocks access to the entire admin panel, even though the other 7 tabs might work fine.
- Safe modification: Wrap each server action call in try/catch with fallback empty data. Add a top-level error boundary (`error.tsx`) for the admin layout.

### Website Throws at Startup if ADMIN_SECRET Missing
- Issue: `src/backend/lib/session.ts:5-7` throws `Error('ADMIN_SECRET environment variable is not set...')` at module evaluation time. If `ADMIN_SECRET` is missing or too short, the entire server fails to start.
- Files: `src/backend/lib/session.ts:5-7`
- Why fragile: Prevents graceful degradation. Even if the public site doesn't need auth, the entire app crashes. The AGENTS.md says `ADMIN_SECRET` must be at least 32 chars, but `session.ts:8` only checks for 16 chars.
- Safe modification: Add validation at a centralized startup point. Allow the public site to function without auth by making `getSecretKey()` lazy or returning a warning instead of throwing for public-only routes.

### Misaligned ADMIN_SECRET Length Checks
- Issue: AGENTS.md states `ADMIN_SECRET` must be ≥32 chars, but `src/backend/lib/session.ts:8` only checks `secret.length < 16`. The AGENTS.md documentation is stricter than the code enforces.
- Files: `src/backend/lib/session.ts:8`, `AGENTS.md` (security section)
- Why fragile: Confusion about minimum requirements — the code allows shorter secrets than documentation recommends.
- Safe modification: Align the code with documentation: check for ≥32 chars in `session.ts`.

### RichTextEditor Custom Extensions
- Issue: `src/frontend/components/admin/shared/RichTextEditor.tsx` includes custom Tiptap extensions (`simple-font-size.ts`, `ResizableImageComponent`, `ResizableYoutubeComponent`) embedded in a single large component. These extensions manipulate the Tiptap editor's internal state.
- Files: `src/frontend/components/admin/shared/RichTextEditor.tsx:39-41`, `src/frontend/components/admin/shared/extensions/simple-font-size.ts`, `ResizableImageComponent.tsx`, `ResizableYoutubeComponent.tsx`
- Why fragile: Custom Tiptap extensions are tightly coupled to Tiptap v3.14.0 internals. Upgrading Tiptap could break them silently. The extensions manipulate ProseMirror transactions directly.
- Safe modification: Pin Tiptap version exactly (not `^3.14.0`). Add integration tests for the rich text editor with real content (tables, images, YouTube embeds, fonts). Test save/load roundtrip.
- Test coverage: Zero.

### OG Image Route Uses Edge Runtime
- Issue: `src/app/api/og/route.tsx:4` sets `export const runtime = 'edge'`. Edge runtime has constraints (no filesystem, limited Node.js APIs). The route doesn't use any edge-incompatible imports currently, but it's fragile.
- Files: `src/app/api/og/route.tsx:4`
- Why fragile: Adding any import to this file that uses Node.js APIs will break the route silently in production (edge runtime).
- Safe modification: Document the edge runtime constraint in a comment. Consider using `nodejs` runtime for consistency unless edge latency is critical.

## Scaling Limits

### Sitemap Fetches Entire Collections
- Current capacity: `getPosts({ limit: 1000 })` — works for up to ~1000 blog posts
- Limit: Beyond 1000 posts, sitemap will silently omit posts. No pagination mechanism.
- Files: `src/app/sitemap.ts:30`
- Scaling path: Implement cursor-based pagination. Add a `total` count and generate a sitemap index at ~50,000 URLs.

### Rate Limiting Resets on Restart
- Current capacity: 5 login attempts / 15 min, 3 contact submissions / 15 min per IP
- Limit: Multi-instance deployments (horizontal scaling) each have independent rate limit state. An attacker can distribute attempts across instances.
- Files: `src/backend/lib/rate-limit.ts`
- Scaling path: Use `RateLimiterRedis` with a shared Redis instance. For single-instance, the current approach is adequate.

### No Database Connection Pool Tuning
- Current capacity: Mongoose default pool size (100 connections)
- Limit: Under concurrent load, connection pool exhaustion could cause request queuing
- Files: `src/backend/lib/db.ts:37-42`
- Scaling path: Add explicit `maxPoolSize` in Mongoose connect options. Monitor connection pool metrics.

## Dependencies at Risk

### Tiptap v3.14.0 (Semantic Version Range)
- Risk: All Tiptap packages use `^3.14.0` in `package.json`, meaning minor/patch updates are auto-accepted. Custom extensions (`simple-font-size.ts`, `ResizableImageComponent`, `ResizableYoutubeComponent`) are tightly coupled to ProseMirror internals that Tiptap wraps.
- Files: `package.json:29-47`, `src/frontend/components/admin/shared/RichTextEditor.tsx`, `src/frontend/components/admin/shared/extensions/`
- Impact: A Tiptap minor update could break the rich text editor with no warning until an admin tries to edit content.
- Migration plan: Pin Tiptap to exact versions (`3.14.0`). Create a visual regression test that loads the editor, inserts content, and verifies HTML output.

### Zod v4 with `error.issues`
- Risk: Zod v4 changed `error.errors` to `error.issues`. If any code path still references `error.errors`, it would return `undefined` instead of the actual issues array. AGENTS.md explicitly warns about this.
- Files: `src/backend/actions/skills.ts:61,119`, `src/backend/actions/testimonials.ts:61,94`, `src/backend/actions/services.ts:46,66`
- Impact: Zod v5 could change the API again. All Zod error handling is manual per-action, making it hard to update globally.
- Migration plan: Extract a shared `formatZodError(error: ZodError): string` utility. Keep Zod version pinned to v4.

## Missing Critical Features

### No Health Check Endpoint
- Problem: No `/api/health` or `/health` endpoint for load balancer health checks. Docker Compose healthcheck exists for MongoDB only (`docker-compose.yml:67-72`).
- Blocks: Cannot configure proper health checks in Kubernetes/ECS. Load balancers can't detect app failures.
- Recommendation: Add `src/app/api/health/route.ts` that returns 200 with MongoDB connectivity status.

### No Structured Logging
- Problem: All logging uses `console.log`/`console.error`/`console.warn`. No log levels, no structured output, no correlation IDs.
- Blocks: Difficult to debug production issues. Cannot aggregate logs in observability platforms (Datadog, Grafana, etc.).
- Recommendation: Add `pino` or `winston` for structured JSON logging. Include request ID in server action logs.

### No Data Retention Policy
- Problem: Contact form submissions (`ContactLog`) are stored indefinitely with full IP addresses.
- Blocks: GDPR compliance — no mechanism for data subject access or deletion requests.
- Recommendation: Add a configurable retention period (e.g., 90 days). Add admin UI to purge old messages. Implement IP anonymization.

## Test Coverage Gaps

### Critical Untested Paths
- **Auth flow** (`src/backend/lib/auth.ts`, `src/backend/actions/auth.ts`): Login, logout, password change, session verification, JWT encryption/decryption — entirely untested.
- **Backup/restore** (`src/backend/actions/backup.ts`): Export, validation, MongoDB transaction restore — completely untested. A bug here could destroy all data.
- **Translation service** (`src/backend/lib/translation-service.ts`): Chunking, retry, validation, temp file management — zero tests for the most complex code in the codebase.
- **All CRUD actions** (`src/backend/actions/projects.ts`, `src/backend/actions/blog.ts`, `src/backend/actions/skills.ts`, `src/backend/actions/services.ts`, `src/backend/actions/testimonials.ts`, `src/backend/actions/site-config.ts`): No tests validate Zod schemas, translation integration, file upload, or data persistence.
- **Contact form** (`src/backend/actions/contact.ts`): Validation, rate limiting, IP logging — untested.
- **Rate limiting** (`src/backend/lib/rate-limit.ts`): No tests verify rate limit behavior under concurrent requests.
- Risk: Every production deployment is a gamble. A single regression in backup restore could cause total data loss.
- Priority: Highest — add tests for backup/restore first (data safety), then auth (security), then CRUD operations.

---

*Concerns audit: 2026-06-17*
