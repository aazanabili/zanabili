# Security

## Supported Versions

| Version | Supported |
|---------|-----------|
| 0.2.x   | Yes       |
| < 0.2   | No        |

## Reporting a Vulnerability

If you discover a security vulnerability, please **do not** open a public issue. Send details to `info@my.zanabili.dev`. You should receive a response within 48 hours.

## Architecture

### Authentication
- Password-only admin login (no username).
- Passwords hashed with `bcryptjs` (10 salt rounds).
- JWT tokens signed with HS256, 1-day expiry using `jose` library.
- Sessions stored in HTTP-only `SameSite=Strict` cookies (`admin_session`).
- `Secure` flag enabled in production.
- No hardcoded secrets — `ADMIN_SECRET` (min 32 chars) and `ADMIN_PASSWORD` must be set in `.env`.
- Defense-in-depth: middleware validates JWT on `/admin/*` routes AND every admin server action calls `requireAuth()`.

### Rate Limiting
- Login: 5 attempts per IP per 15 minutes.
- Contact form: 3 submissions per IP per 15 minutes.
- Implemented with `rate-limiter-flexible` (in-memory — resets on restart).

### Input Validation
- All server actions validate input with Zod schemas before processing.
- Maximum lengths enforced on all string fields.
- URLs validated with `z.string().url()`.
- Contact form: name (2-100), email (max 254), message (10-5000).
- Backup restore: JSON structure validated with Zod before processing.

### XSS Prevention
- All HTML content sanitized with DOMPurify (`isomorphic-dompurify`) before storage AND before rendering.
- Allowed tags: standard HTML (h1-h6, p, a, img, table, iframe, etc.).
- Allowed attributes: href, src, alt, class, style, etc.
- `javascript:` and `data:` URIs blocked.

### Content Security Policy
```
default-src 'none';
script-src 'self' 'unsafe-inline' http://localhost:8400;
style-src 'self' 'unsafe-inline';
img-src 'self' blob: data: https:;
font-src 'self' data:;
connect-src 'self' https: http://localhost:8400;
object-src 'none';
base-uri 'self';
form-action 'self';
frame-ancestors 'self';
```
- `'unsafe-eval'` removed — no `eval()` permitted.
- `localhost:8400` entries are for development (impeccable live mode).

### Security Headers
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN`
- `Referrer-Policy: origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`
- `poweredByHeader: false` (hides Next.js version)

### Backup & Restore
- Backup exports all database collections as JSON.
- Restore validates backup structure with Zod.
- Restore is wrapped in a MongoDB transaction for atomicity.
- **Warning:** backup files contain password hashes — treat as sensitive.

### Admin Isolation
- `robots: { index: false, follow: false }` on admin layout.
- Admin routes blocked in `robots.txt`.
- Admin uses Geist/Geist Mono fonts (the public site uses Inter + IBM Plex Sans Arabic).

## Dependencies

Run `npm audit` regularly. Key security dependencies:
- `bcryptjs` — password hashing
- `jose` — JWT signing and verification
- `isomorphic-dompurify` — HTML sanitization
- `rate-limiter-flexible` — rate limiting
- `zod` — input validation schemas

HTTP security headers (HSTS, CSP, X-Frame-Options, etc.) are configured directly in `next.config.ts`.

## Known Limitations

- Rate limiting is in-memory only — resets on server restart and doesn't scale across instances. Consider Redis for production.
- MongoDB connection lacks explicit TLS configuration — ensure `MONGODB_URI` uses `mongodb+srv://` or configure `ssl: true`.
- Backup export includes password hashes — backup files must be stored securely.
- CSP uses `'unsafe-inline'` for script-src — required for Next.js dev scripts; consider nonce-based approach for stricter production CSP.
