# Portfolio Foundation (Phase 0)

A bilingual (English / Arabic RTL), dark-first personal portfolio foundation built with Next.js App Router, strict TypeScript, Tailwind CSS v4, `next-intl`, and `next-themes`.

## Getting Started

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL` (defaults to `http://localhost:3000` locally):
   ```bash
   cp .env.example .env.local
   ```
2. Install dependencies and start the development server:
   ```bash
   npm install
   npm run dev
   ```
3. Run type-checking, formatting, linting, and production build checks:
   ```bash
   npm run typecheck
   npm run format:check
   npm run lint
   npm run build
   ```

## Folder Structure

```text
src/
├── app/
│   ├── api/                 # Hardened API route handlers (contact, testimonials)
│   ├── [locale]/
│   │   ├── admin/           # Protected workspace placeholder (deny-by-default, noindex)
│   │   ├── blog/            # Blog index + [slug] detail placeholders
│   │   ├── projects/        # Projects index + [slug] detail placeholders
│   │   ├── [...rest]/       # Catch-all for localized 404 handling
│   │   ├── error.tsx        # Branded error boundary (no internal error leaks)
│   │   ├── layout.tsx       # Locale shell, Google fonts, CSP nonce, providers, nav/footer
│   │   ├── not-found.tsx    # Branded 404 page
│   │   └── page.tsx         # Home page with 8 ordered section placeholders
│   ├── globals.css          # Tailwind v4 setup, theme tokens, fluid typography
│   ├── layout.tsx           # Root wrapper
│   ├── robots.ts            # Env-driven robots.txt (excludes /admin)
│   └── sitemap.ts           # Dynamic EN/AR sitemap.xml
├── components/
│   ├── layout/              # Navbar, MobileNavDrawer, Footer, PageTransition
│   ├── providers/           # ThemeProvider, SmoothScrollProvider (Lenis + MotionConfig)
│   ├── sections/            # SectionPlaceholder + Hero..Contact ordered sections
│   └── ui/                  # ThemeToggle, LanguageSwitcher, CustomCursor, AmbientCanvas
├── data/                    # Typed bilingual mock data modules
├── hooks/                   # Client hooks (useIsMobile, useScrolled, useEscapeKey)
├── i18n/                    # next-intl routing, navigation helpers, request config
├── lib/
│   ├── actions/             # Server Actions for form submissions
│   ├── api/                 # Shared route handler helpers
│   ├── schemas/             # Zod validation schemas (contact, testimonial, admin)
│   ├── auth.ts              # Deny-by-default /admin auth placeholder
│   ├── constants.ts         # Centralized constants
│   ├── data.ts              # Async data layer (ready for Supabase swap)
│   ├── env.ts               # Zod-validated server/public env helpers
│   ├── locale.ts            # Shared locale resolution helper
│   ├── rate-limit.ts        # Swappable rate limiter abstraction
│   ├── sanitize.ts          # Plain-text, HTML, and URL sanitization helpers
│   ├── site.ts              # Canonical URL & SEO metadata helpers
│   ├── submissions.ts       # Shared submission validation/sanitization pipeline
│   └── utils.ts             # Classname merge helper
├── messages/                # Translation dictionaries (en.json, ar.json)
├── types/                   # TypeScript interfaces mirroring future DB tables
└── middleware.ts            # CSP nonces, /admin auth guard, and locale routing
```

## Adding a Language String

1. Add the key and translation to both `src/messages/en.json` and `src/messages/ar.json`.
2. Consume it in Server Components with `getTranslations(...)` from `next-intl/server`, or in Client Components with `useTranslations(...)` from `next-intl`.

## Swapping Mock Data for Supabase

All pages read data exclusively through async functions in `src/lib/data.ts`.
See `SECURITY.md` for the security architecture and the Phase 2 Supabase RLS, Auth, and Storage checklist.
