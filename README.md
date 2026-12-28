# Personal Portfolio

A bilingual (English / Arabic RTL), dark-first personal portfolio built with Next.js 15 App Router, strict TypeScript, Tailwind CSS v4, `next-intl`, `next-themes`, Three.js, GSAP, and Lenis.

## Current Phase

**Phase C — Persistent Stage + Featured Projects Cards (pre-Supabase)** — One fixed full-viewport WebGL particle stage lives behind the landing page from hero to footer, combining an always-on ambient dot layer (`aGroup = 0`), the pinned hero multi-step sequence, the stylized 3D developer bust at `#about`, and four DOM-anchored particle project cards at `#projects` with hover/focus/mobile clip-path image reveals. Non-landing routes never mount the stage.

## Getting Started

This repository uses **Bun** (`bun.lock` is the sole lockfile).

1. Copy `.env.example` to `.env.local` and configure `NEXT_PUBLIC_SITE_URL` (defaults to `http://localhost:3000` locally):
   ```bash
   cp .env.example .env.local
   ```
2. Install dependencies and start the development server:
   ```bash
   bun install
   bun run dev
   ```

## Checks & Tests

```bash
bun run typecheck      # tsc --noEmit
bun run lint           # eslint .
bun run format:check   # prettier --check .
bun run build          # next build
```

Run standalone Bun unit checks directly with `bun - <<'EOF' ... EOF` (or `bun test`) to verify pure modules (`src/lib/particles/director.ts`, `src/lib/particles/targets/cardsMath.ts`, `src/lib/particles/targets/cardsTarget.ts`, `src/lib/particles/targets/bustTarget.ts`, `src/lib/particles/targets/ambientTarget.ts`, `src/lib/blog-utils.ts`).

## Architecture

```text
src/
├── app/
│   ├── api/                 # Hardened API routes (contact, testimonials)
│   ├── feed.xml/ & ar/      # Localized RSS 2.0 feeds
│   ├── [locale]/            # Localized App Router tree (en LTR / ar RTL)
│   │   ├── admin/           # Deny-by-default admin placeholder (noindex)
│   │   ├── blog/            # Safe Markdown notes index, [slug], OG image
│   │   ├── projects/        # Projects index, [slug] case study, OG image
│   │   └── page.tsx         # Landing page mounting ParticleStageLoader once
│   ├── globals.css          # Theme tokens, data-stage transparency & card fallback
│   ├── robots.ts & sitemap.ts
├── components/
│   ├── landing/             # Persistent WebGL stage (ParticleStage/Loader, useSceneDirector,
│   │                        # useAnchorRects, mountParticleStage, stageFrame, stageRuntime, stageScheduler)
│   ├── blog/                # Safe MarkdownBody, CopyCodeButton, ReadingProgressBar
│   ├── layout/              # Navbar, MobileNavDrawer, Footer (masked wordmark + BackToTop)
│   ├── providers/           # ThemeProvider, SmoothScrollProvider (Lenis + ScrollTrigger)
│   ├── sections/            # Hero, About, Featured (landing #projects), Projects (/projects),
│   │                        # Experience, Services, Testimonials, Notes, Contact
│   └── ui/                  # CustomCursor, LanguageSwitcher, ProjectVisual, ThemeToggle
├── lib/
│   ├── particles/           # ParticleSystem (ambient/shape aGroup + 4 anchored groups), director.ts,
│   │                        # scenes.config.ts (LANDING_SCENES), particles.config.ts,
│   │                        # shaders/ (snoise, anchors, vertex, fragment), targets/ (text, dust,
│   │                        # computer, skillsConstellation, bust, cards, cardsMath, strokePath, ambient)
│   ├── security/csp.ts      # Shared CSP builder for middleware.ts and next.config.ts
│   └── data.ts, blog-utils.ts, rss.ts, schemas/, sanitize.ts, site.ts
├── messages/                # Translation dictionaries (en.json, ar.json)
└── middleware.ts            # Request-header CSP nonces, /admin guard, locale routing
```

## Notes

- **Adding a section shape**: Add a target provider under `src/lib/particles/targets/`, wire it in `targetCache.ts`, and update its `shape` entry in `LANDING_SCENES` (`src/lib/particles/scenes.config.ts`). For DOM-anchored particle groups, add `anchors: { selector, count }` on the scene entry.
- **Fallback mode**: `prefers-reduced-motion`, missing WebGL, or low-tier hardware sets `data-stage="off"` on `<html>`, skips mounting the canvas, restores solid section backgrounds, and displays featured card visuals statically at low opacity.
- **Translations**: Keep matching keys in `src/messages/en.json` and `src/messages/ar.json`.
- **Security**: `src/lib/security/csp.ts` is the single source of truth for CSP directives across `src/middleware.ts` and `next.config.ts`.
