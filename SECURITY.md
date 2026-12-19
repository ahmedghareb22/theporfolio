# Security Architecture & Hardening Checklist

This document summarizes the security controls implemented in the portfolio foundation and outlines the Phase 2 checklist for connecting Supabase Auth, Postgres, and Storage.

## Phase 0 Implemented Safeguards

### 1. HTTP Security Headers & Content Security Policy (CSP)

- **Baseline headers (`next.config.ts`)**: Applied globally across all routes:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  - `Content-Security-Policy` baseline blocking plugins (`object-src 'none'`), framing (`frame-ancestors 'none'`), and unexpected origins.
- **Per-request CSP nonces (`src/middleware.ts` + `src/app/[locale]/layout.tsx`)**:
  - Generates a cryptographic 128-bit nonce per request on matched app routes, attaches `'nonce-<value>' 'strict-dynamic'` to `script-src`, and passes the nonce to `ThemeProvider`.
  - Development mode allows `'unsafe-eval'` solely for React/Next fast refresh; production omits it.

### 2. Protected `/admin` Access Control & Indexing Exclusion

- **Deny-by-default middleware gate (`src/middleware.ts` + `src/lib/auth.ts`)**:
  - Intercepts `/admin`, `/en/admin`, and `/ar/admin` before rendering.
  - `isAdminAuthorized()` denies access by default and redirects unauthenticated visitors back to their locale root with `X-Robots-Tag: noindex, nofollow, noarchive` and `Cache-Control: no-store`.
- **Defense-in-depth (`src/app/[locale]/admin/page.tsx`)**:
  - Performs a matching server-side `hasServerAdminSession()` check and configures `robots: { index: false, follow: false }` in metadata.
- **Search engine exclusion (`src/app/robots.ts`)**: Disallows `/admin`, `/en/admin`, and `/ar/admin` and omits `/admin` from `sitemap.xml`.

### 3. Input Validation, Sanitization & Abuse Prevention

- **Shared Zod schemas (`src/lib/schemas/`)**: Strict schemas for contact messages, testimonial submissions, and future admin CRUD payloads (`projectInputSchema`, `postInputSchema`, `testimonialModerationSchema`, `siteSettingsSchema`).
- **Server-side processing (`src/lib/submissions.ts`, `src/app/api/*`, `src/lib/actions/submissions.ts`)**:
  - Validates JSON content-type and maximum payload size (`16 KB`).
  - Applies per-IP rate limiting via a swappable `RateLimiter` interface (`src/lib/rate-limit.ts`).
  - Enforces a silent `website` honeypot check and server-assigned `status: 'pending'` on new testimonials.
  - Strips control characters, directional spoofing markers, and unsafe HTML/URI schemes (`src/lib/sanitize.ts`).
  - Returns generic error messages to callers without exposing stack traces or internal errors.

### 4. Environment Variable Boundaries

- **Typed Zod env validation (`src/lib/env.ts`)**: Fails fast at build or startup if configured URLs or secrets are malformed.
- **Strict client/server separation**: Only `NEXT_PUBLIC_*` keys are exposed via `getPublicEnv()`. Calling `getServerEnv()` in browser contexts throws immediately. Private keys (`SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_SESSION_SECRET`, `GEMINI_API_KEY`) must never use the `NEXT_PUBLIC_` prefix.

### 5. Safe Rendering & External Links

- Zero usage of `dangerouslySetInnerHTML`.
- All external links validate URL protocols (`https:`, `http:`, `mailto:`) and include `rel="noopener noreferrer"`.

---

## Phase 2 Checklist (Supabase Auth, Database & Storage)

- [ ] **Row Level Security (RLS)**: Enable RLS on every table (`projects`, `skills`, `experiences`, `services`, `testimonials`, `posts`, `messages`, `site_settings`) before inserting production data.
- [ ] **Public vs. Private Table Policies**:
  - `projects`, `skills`, `experiences`, `services`, `site_settings`: public `SELECT` only; `INSERT`/`UPDATE`/`DELETE` restricted to authenticated admin role.
  - `posts`: public `SELECT` restricted to `WHERE published = true`.
  - `testimonials`: public `SELECT` restricted to `WHERE status = 'approved'`; public `INSERT` forced to `status = 'pending'`.
  - `messages`: no public `SELECT`; `INSERT` via server-side route/action only; `SELECT`/`UPDATE`/`DELETE` restricted to authenticated admin.
- [ ] **Supabase Auth Replacement**: Replace `isAdminAuthorized()` and `hasServerAdminSession()` in `src/lib/auth.ts` with `@supabase/ssr` `supabase.auth.getUser()` plus explicit admin role/email verification (never rely solely on `getSession()` on the server).
- [ ] **Service-Role Key Hygiene**: Keep `SUPABASE_SERVICE_ROLE_KEY` exclusively in server-only modules (`src/lib/env.ts` -> `getServerEnv()`) and never import it in client components or Edge middleware unless strictly required.
- [ ] **Distributed Rate Limiting**: Swap `InMemoryRateLimiter` in `src/lib/rate-limit.ts` for an Upstash Redis implementation (`@upstash/ratelimit`) before scaling across serverless instances.
- [ ] **Storage Bucket Rules**: Restrict portfolio media uploads to authenticated admin users, validate MIME types and max file sizes on upload, and serve public assets through signed/public read-only policies.
- [ ] **Rich Blog Content Sanitization**: Render Markdown via `react-markdown` (without raw HTML plugins), or pass any stored HTML through `sanitizeHtml()` / DOMPurify before rendering.
