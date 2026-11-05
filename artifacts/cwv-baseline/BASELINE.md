# CWV baseline (pre WP-E1-4) — read-only

- Updated: 2026-11-05T21:29+01:00 (Europe/Berlin)
- Production host (authoritative): `https://zanabili.dev` (HTTP 200; Cloudflare)
- `https://my.zanabili.dev`: out of scope for this baseline (500 / not the live site)

## A) Production — `https://zanabili.dev/` (en)

- When: 2026-11-05T20:28:56Z fetchTime
- Tool: Lighthouse 13.6.0, mobile (moto g power), simulated throttling, headless Chrome 157
- Artifacts: `prod-en-mobile.report.json`, `prod-en-mobile.report.html`

| Metric | Value | Rating (lab) |
|---|---|---|
| Performance score | 0.45 | — |
| LCP | 16467 ms (16.5 s) | poor (>4 s) |
| FCP | 15267 ms (15.3 s) | poor |
| CLS | 0 | good (<0.1) |
| TBT | 420 ms | needs improvement (INP lab proxy; field INP NOT RUN) |
| Speed Index | 15267 ms | poor |
| TTI | 18350 ms | poor |
| TTFB (server-response-time) | 660 ms | needs improvement |

Locale probes (headers only): `/`, `/ar`, `/de` → HTTP 200.

### SEO surface notes (prod headers / fetch — for WP-E1-4)

- `hreflang` Link headers use **http://** zanabili.dev (not https) for en/ar/de/x-default.
- OG image fetch still resolves via `https://my.zanabili.dev/api/og?...` (stale host).
- `Cache-Control: private, no-cache, no-store` → `cf-cache-status: DYNAMIC`.
- CSP allows `http://localhost:8400` in script-src/connect-src (dev leak on prod).

## B) Local Docker lab — `http://127.0.0.1/` (superseded for production claims)

- When: 2026-11-05T21:16+01:00
- Target: Docker `portfolio-app` on port 80 (built image; disk WIP for WP-E1-1 not in image)
- Artifacts: `home-en-mobile.report.json`, `home-en-mobile.report.html`

| Metric | Value | Rating (lab) |
|---|---|---|
| Performance score | 0.44 | — |
| LCP | 11387 ms (11.4 s) | poor |
| FCP | 11387 ms | poor |
| CLS | 0 | good |
| TBT | 466 ms | needs improvement |
| Speed Index | 11387 ms | poor |
| TTFB | 68 ms | good |

## Limitations

- INP field data not collected (CrUX/RUM NOT RUN).
- ar/de full Lighthouse NOT RUN this pass (HTTP 200 confirmed only).
- Lab LCP on production is worse than Docker lab; treat section A as the gate baseline for before/after WP-E1-4.
- Local `next start` on host: Mongo URI host `mongodb` not resolvable outside Compose (Backend owns).
