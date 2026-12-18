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
3. Run type-checking, linting, and production build checks:
   ```bash
   npm run lint
   npm run build
   ```

## Folder Structure

```text
src/
├── app/
│   ├── [locale]/
│   │   ├── admin/           # Protected workspace placeholder (noindex)
│   │   ├── blog/            # Blog index + [slug] detail placeholders
│   │   ├── projects/        # Projects index + [slug] detail placeholders
│   │   ├── [...rest]/       # Catch-all for localized 404 handling
│   │   ├── error.tsx        # Branded error boundary
│   │   ├── layout.tsx       # Locale shell, Google fonts, providers, nav/footer
│   │   ├── not-found.tsx    # Branded 404 page
│   │   └── page.tsx         # Home page with 8 ordered section placeholders
│   ├── globals.css          # Tailwind v4 setup, theme tokens, fluid typography
│   ├── layout.tsx           # Root wrapper
│   ├── robots.ts            # Env-driven robots.txt (excludes /admin)
│   └── sitemap.ts           # Dynamic EN/AR sitemap.xml
├── components/
│   ├── layout/              # Navbar, Footer, PageTransition
│   ├── providers/           # ThemeProvider, SmoothScrollProvider (Lenis + MotionConfig)
│   ├── sections/            # Hero, About, Projects, Skills, Experience, Services, Testimonials, Contact
│   └── ui/                  # ThemeToggle, LanguageSwitcher, CustomCursor, AmbientCanvas (R3F)
├── data/                    # Typed bilingual mock data modules
├── hooks/                   # Client hooks
├── i18n/                    # next-intl routing, navigation helpers, request config
├── lib/                     # Async data layer (data.ts), SEO metadata helpers (site.ts), utils
├── messages/                # Translation dictionaries (en.json, ar.json)
├── types/                   # TypeScript interfaces mirroring future DB tables
└── middleware.ts            # Locale prefix routing middleware (Next.js 15)
```

## Adding a Language String

1. Add the key and translation to both `src/messages/en.json` and `src/messages/ar.json`.
2. Consume it in Server Components with `getTranslations(...)` from `next-intl/server`, or in Client Components with `useTranslations(...)` from `next-intl`.

## Swapping Mock Data for Supabase

All pages and components read data exclusively through async functions in `src/lib/data.ts` (such as `getProjects()`, `getSkillsByCategory()`, `getTestimonials()`, and `getPosts()`).

To connect Supabase later:
1. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` / Vercel.
2. Replace the mock array reads inside `src/lib/data.ts` with Supabase queries returning the exact interfaces defined in `src/types/index.ts`—no page or component edits required.
