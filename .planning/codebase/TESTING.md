# Testing Patterns

**Analysis Date:** 2026-06-17

## Test Framework

**Runner:**
- **Not configured.** No test framework is present in the project.
- No `jest`, `vitest`, `mocha`, `ava`, or other test runner dependencies in `package.json`
- No test script in `package.json` scripts

**Assertion Library:**
- Not applicable — no testing infrastructure exists

**Run Commands:**
- No test commands available. The project relies on `npm run build` for type-checking and `npm run lint` for code quality.

## Test File Organization

**Location:**
- No test files exist anywhere in the repository
- Searched patterns: `*.test.*`, `*.spec.*` — zero results

**Naming:**
- Not applicable — no test files to analyze

**Structure:**
- Not applicable

## Test Structure

**Suite Organization:**
No test suites exist. If tests are added, the project would benefit from following the conventions below.

**Recommended structure based on project architecture:**
- Server actions: `src/backend/actions/__tests__/` or co-located `*.test.ts`
- Validation schemas: `src/frontend/lib/validations/__tests__/` or co-located
- Utilities: `src/backend/lib/__tests__/`, `src/frontend/lib/__tests__/`
- React components: `src/frontend/components/**/__tests__/` or co-located `*.test.tsx`

**Patterns:**
- Not applicable

## Mocking

**Framework:**
- Not configured. No `jest.mock`, `vi.mock`, or sinon dependencies.

**Potential mocking needs the project would have:**
- `mongoose` calls — database operations in server actions
- `next/headers` — `cookies()`, `headers()` in auth and rate limiting
- `next/navigation` — `redirect()`, `revalidatePath()`
- `next-intl` — translation functions
- `@google/generative-ai` — Gemini API calls in translation service
- `bcryptjs` — password hashing in auth
- `jose` — JWT operations in session
- `nodemailer` — email sending (if present)
- `rate-limiter-flexible` — rate limiting
- `isomorphic-dompurify` — HTML sanitization (can run directly)

## Fixtures and Factories

**Test Data:**
- No fixture files or test factories exist
- Models such as `IBlogPost`, `IProject`, `IService` would benefit from factory functions to generate valid test documents

**Location:**
- Not applicable

## Coverage

**Requirements:** No coverage enforcement configured

**View Coverage:**
- No coverage tool configured

## Test Types

### Unit Tests
**Not present.** These would be most valuable for:
- Zod validation schemas (`contactFormSchema`, per-action schemas in `site-config.ts`, `services.ts`, `blog.ts`, `projects.ts`)
- Utility functions (`sanitize.ts`, `utils.ts`, `generateSlug()` helpers)
- Auth logic (`session.ts` encrypt/decrypt, `auth.ts` password verification)
- Translation chunking logic (`translation-service.ts`)
- Rate limiter configuration (`rate-limit.ts`)
- Upload file validation (`upload.ts`)

### Integration Tests
**Not present.** These would be most valuable for:
- Server actions with mocked database (CRUD lifecycle tests)
- Auth flow (login, session creation, logout, requireAuth guard)
- Contact form end-to-end (validation + rate limit + DB write)
- Backup export/restore with Zod validation + MongoDB transactions

### E2E Tests
**Not present.** These would be most valuable for:
- Admin panel flows (login → create post → edit → delete)
- Public page rendering with i18n (en, ar, de locales)
- Image upload flows
- Drag-and-drop reordering
- Contact form submission

## Common Patterns

**Async Testing:**
No patterns exist. Recommended approach for server actions:
```typescript
// Example pattern for testing a server action
describe("getPosts", () => {
    it("returns published posts when publishedOnly is true", async () => {
        // arrange: seed test data
        // act: await getPosts({ publishedOnly: true })
        // assert: verify only published posts returned
    });
});
```

**Error Testing:**
No patterns exist. Recommended approach for Zod validation:
```typescript
// Example pattern for testing Zod schema validation
describe("BlogPostSchema", () => {
    it("rejects when English title is empty", () => {
        expect(() => BlogPostSchema.parse({ title: { en: "" } })).toThrow(z.ZodError);
    });
});
```

## Test Infrastructure Gap Summary

| Area | Status | Priority |
|------|--------|----------|
| Test runner | None configured | High |
| Unit tests | 0 tests | High |
| Integration tests | 0 tests | Medium |
| E2E tests | 0 tests | Low (admin-only app) |
| Coverage tracking | None | Medium |
| CI test step | None | Medium |
| Test data factories | None | Low |
| Mocking helpers | None | Medium |

**Why testing matters for this project:**
- Server actions handle data mutations without an API layer — bugs directly affect data integrity
- Zod schemas are defined per-action but not tested — validation edge cases may be missed
- Translation service has complex chunking and retry logic that would benefit from unit tests
- Auth has a freshness check (password change invalidation) with edge-case timing windows
- Backup restore uses MongoDB transactions — atomicity should be verified
- No safety net for refactoring — changes to models or actions require manual retesting

---

*Testing analysis: 2026-06-17*
