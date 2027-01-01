# pahopu — Personal Portfolio

Personal portfolio of **Pham Hoang Phuc**, built with **Next.js 16**, **TypeScript**, and **Tailwind CSS v4**. Two themes — **CONGBDAY** (light, playful) and **CONGB812** (dark, a paper boat in a starry cosmos) — a Spotify embed launcher, and a few hidden surprises.

<div align="center">

[![CI](https://github.com/pahopu/pahopu-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/pahopu/pahopu-portfolio/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Framer Motion](https://img.shields.io/badge/Framer-Motion-E902BD?style=flat-square&logo=framer)](https://www.framer.com/motion/)
[![pnpm](https://img.shields.io/badge/pnpm-F69220?style=flat-square&logo=pnpm&logoColor=white)](https://pnpm.io/)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-black?style=flat-square&logo=vercel)](https://vercel.com/)

</div>

## Features

- **Theme switch** — the sun/moon toggle swaps **CONGBDAY** (light: lime / yellow / blue / pink / orange) and **CONGB812** (dark: cover-inspired navy, sky, paper-white and sunflower-yellow). **CONGB812 is the default** whatever the OS colour scheme is, a choice of CONGBDAY persists (`next-themes`), and the toggle's label and tooltip name the theme you switch to (EN/VI). Both are plain CSS token sets in `src/app/globals.css` (`:root` and `.dark`), AA-checked
- **CONGB812 night hero** — a painted bay at night: islands in mist, a thin moon and a paper boat with a lamp inside it, drifting slowly. Painted in code by `node scripts/paint-hero.mjs night` (at most about 115 KB, loaded only in this theme); it stands still under `prefers-reduced-motion`
- **Spotify launcher** — the floating "pahopu's picks" pill (draggable, dockable to any corner; a round button in the header on phones, upright or sideways) opens the official Spotify embed on click: nothing third-party loads before that, no autoplay, no audio files in the repo. Light plays *Nhớ Em 8 Lần* (CONGBDAY EP), dark plays *mặt trăng và hoa hướng dương* (CONGB812 EP); toggling the theme while it is open swaps the track. `Esc` or the close button dismisses it, and a credit line links to the track on Spotify
- **CONGBDAY day hero** — the same bay by day, with a sun, balloons and a paper plane. Painted by `node scripts/paint-hero.mjs day` (at most 107 KB, 91 KB on phones, loaded only in this theme), and as still under `prefers-reduced-motion`
- **Gyroscope parallax** — the hero's sky drifts with the phone
- **Per-theme touches** — footer caption, scroll-progress bar whose head is a star (light) or a tiny paper boat (dark), and a 404 page with the night's lantern boat or the day's paper plane
- **Share image** — `/[locale]/opengraph-image` writes the name and role over the painted night bay (`node scripts/paint-hero.mjs night share`) as a JPEG of about 130 KB. Raise `v` in `src/lib/og-image.ts` whenever the picture changes: chat apps keep the old one by its address
- **Star cursor trail** — stars follow mouse/touch across the whole page; click burst effect
- **Idle screensaver** — painted paper scraps (CONGBDAY) or fireflies and the lantern boat (CONGB812) drift across the screen when idle
- **Custom SVG project illustrations** — each project has a hand-crafted illustration instead of a screenshot
- **Interactive case study modal** — per-project deep dive with STAR-format modules and architecture diagrams
- **i18n** — English / Vietnamese via `next-intl`, with `sitemap.xml`/`robots.txt` covering both locales
- **Writing** — typed articles (`src/content/writing/`) rendered at `/[locale]/writing` and `/[locale]/writing/[slug]`, with a table of contents, reading time and draft gating (see [Writing](#writing))
- **Functional contact form** — EmailJS + React Hook Form, no backend required
- **Easter eggs** — Konami code, shake (mobile), typing sequence, logo click burst — all respect `prefers-reduced-motion`
- **Security headers** — CSP, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` set via `next.config.ts`

## Tech Stack

| Layer | Library |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| UI Primitives | shadcn/ui (Radix) |
| Animation | Framer Motion |
| i18n | next-intl |
| Theme | next-themes |
| Forms | React Hook Form |
| Email | EmailJS |
| Icons | Lucide React, Simple Icons |
| Testing | Vitest + React Testing Library (unit), Playwright (E2E) |
| Package manager | pnpm |

## Project Structure

```
├── .github/workflows/      # CI (lint, test, build) on push/PR to main
├── messages/                # i18n translations (en.json, vi.json)
├── public/
│   ├── files/Pham_Hoang_Phuc_CV.pdf     # English CV (photo-free)
│   ├── files/Pham_Hoang_Phuc_CV_VI.pdf  # Vietnamese CV (photo-free)
│   └── images/               # Project assets
├── src/
│   ├── app/
│   │   ├── [locale]/         # Next.js App Router with locale segment (home, writing/)
│   │   ├── sitemap.ts        # /sitemap.xml — both locales, hreflang alternates
│   │   └── robots.ts         # /robots.txt
│   ├── components/
│   │   ├── sections/          # Hero, About, Skills, Projects, Experience, Contact
│   │   │   └── projects/       # ProjectCard, ProjectCaseStudy, ProjectImage
│   │   ├── shared/             # Navbar, Footer, FloatingMusicPlayer (Spotify launcher), PaperBoat, EasterEgg, ...
│   │   │   └── deferred-widgets.tsx  # Lazy-loads the Spotify launcher & easter egg (no SSR)
│   │   └── ui/                  # shadcn/ui primitives
│   ├── constants/              # All content data (projects, skills, experience, socials)
│   ├── content/writing/        # Writing articles as typed data + draft gating
│   ├── hooks/                   # useKonamiCode, useTypingSequence, useMediaQuery
│   ├── i18n/                     # next-intl routing & request config
│   └── lib/                        # utils (cn, prefersReducedMotion), spotify (track IDs + embed URLs)
└── vitest.config.ts
```

## Getting Started

### 1. Clone

```bash
git clone https://github.com/pahopu/pahopu-portfolio.git
cd pahopu-portfolio
```

### 2. Install

```bash
pnpm install
```

### 3. Environment variables

Copy `.env.example` to `.env.local` and fill in your EmailJS credentials:

```bash
cp .env.example .env.local
```

Get these from [emailjs.com](https://www.emailjs.com/).

### 4. Run

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start the dev server (Turbopack) |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | ESLint |
| `pnpm test` | Run the Vitest unit suite |
| `pnpm test:e2e` | Run the Playwright E2E suite (builds + serves the app, needs `pnpm exec playwright install chromium` once) |
| `pnpm test:e2e:drafts` | Run only the draft-preview E2E spec against a build made with `NEXT_PUBLIC_SHOW_DRAFTS=1` |

CI (`.github/workflows/ci.yml`) runs lint, unit tests, build, and the E2E suite on every push/PR to `main`.

### E2E test coverage (`e2e/`)

Beyond page-load smoke checks, the suite locks in the accessibility/UX fixes from the last review pass — regressions here would otherwise only be caught by eyeballing the site:

- **`reduced-motion.spec.ts` / `idle-screensaver.spec.ts`** — decorative star effects (cursor trail, click sparkle, idle screensaver) are disabled under `prefers-reduced-motion: reduce`, and still fire normally otherwise. Idle timers are advanced with Playwright's clock API (`page.clock.runFor`) instead of real waits.
- **`idle-screensaver.spec.ts`** — a particle's `z-index` stays below an open case-study dialog's, so it can't visually overlap a modal.
- **`focus-visible.spec.ts`** — the logo button shows a visible focus ring on keyboard `Tab`.
- **`theme.spec.ts`** — CONGB812 by default on every route from the first paint (light OS, no saved choice, and without JavaScript), a CONGBDAY choice persists across reloads and navigation, the toggle's label/tooltip names the target theme (EN/VI), per-theme caption and scroll-progress head, and boat/stars stop moving under `prefers-reduced-motion`.
- **`music-player.spec.ts`** — no Spotify request before the click, no autoplay, the right track per theme and a swap on theme change, `Esc`/close dismissal with focus returned, credit link, strict CSP (`frame-src https://open.spotify.com`), no audio files shipped.
- **`a11y.spec.ts`** — axe (WCAG 2 A/AA, including colour contrast) on both themes, both locales, with the player panel open, and on the 404 page.
- **`writing.spec.ts` / `writing-drafts.spec.ts`** — the published article (both locales, `lang="en"` body, JSON-LD, sitemap, canonical, axe in both themes, mobile table scroll) and the draft gating via a fixture draft: 404 in a normal build, previewable with a badge under `NEXT_PUBLIC_SHOW_DRAFTS=1`.
- **`smoke.spec.ts`** — both locales render, the locale switcher navigates correctly, `sitemap.xml`/`robots.txt` are served.

## Writing

Articles are typed data, not MDX: one file per article in `src/content/writing/` (blocks: `heading`, `paragraph`, `list`, `table`; inline runs for **bold**, *italic* and `code`), registered in `ARTICLES` in `src/content/writing/index.ts`. Reading time is computed (200 words/min). Articles are English-only; the Vietnamese pages show the same text with a short note and `lang="en"` on the body.

**Publish or unpublish** — flip `published` in the article file.

- `published: true` — the article appears in the Writing list, the nav (the *Writing* link shows as soon as at least one article is published), `sitemap.xml`, and gets Article JSON-LD, canonical and Open Graph metadata.
- `published: false` — a draft. In a production build it is hidden everywhere: not in the list, nav, sitemap or JSON-LD, and its URL returns 404 (so does `/writing` itself while nothing is public).

**Preview a draft** — drafts are visible, with a *Draft* badge and `noindex`, in `pnpm dev`, or in a build made with `NEXT_PUBLIC_SHOW_DRAFTS=1` (for example `NEXT_PUBLIC_SHOW_DRAFTS=1 pnpm build && pnpm start`). The flag is inlined at build time, so never set it on the production deployment. A draft never changes the nav link, sitemap or JSON-LD, even in preview.

**Adding an article** — copy `screen-reader-testing-webview.ts`, change the slug/title/description/date/blocks, and add it to `ARTICLES`. Add a `vi` text (see `*.vi.ts`) to show Vietnamese on /vi. Start with `published: false` and flip it when ready.

**Tests** — gating is unit-tested with fixtures (`src/content/writing/index.test.ts`, `src/lib/sitemap-entries.test.ts`) and end to end with a draft fixture article that exists only when `NEXT_PUBLIC_E2E_DRAFT_FIXTURE=1` (set by the Playwright config and CI, never in production).

## Content Model

Adding or editing content doesn't require touching component code — everything lives in `src/constants/index.tsx` and `messages/*.json`.

**Adding a project** — append an entry to the `PROJECTS` array in `src/constants/index.tsx`. Shape:

```ts
{
  id: "my-project",
  title: "...",
  description: "...",
  tags: ["Vue 3", "TypeScript", ...],
  links: { demo: "https://...", github: null },
  achievements: ["...", "..."],
  featured: false,
  caseStudy: {
    type: "complex", // drives which case-study layout renders
    overview: { challenge, solution, impact },
    diagram: { type: "hub-spoke" | "pipeline", title, nodes: [{ label }] },
    modules: [
      { id, name, icon, star: { situation, task, action: [...], result } },
    ],
  },
}
```

Project illustrations are hand-drawn SVGs, not screenshots — see `src/components/sections/projects/project-image.tsx` for the pattern.

**Adding a locale** — add the locale code to `locales` in `src/i18n/routing.ts`, add a matching `messages/<locale>.json` with the same top-level keys (`nav`, `hero`, `about`, `skills`, `projects`, `experience`, `contact`, `player`, `footer`, `not_found`), and it flows through automatically to routing, `generateStaticParams`, and `sitemap.ts`.

## Customization

- **Content** (projects, experience, skills, socials): `src/constants/index.tsx`
- **Translations**: `messages/en.json`, `messages/vi.json`
- **Project illustrations**: `src/components/sections/projects/project-image.tsx`
- **Spotify tracks** (one per theme): `TRACKS` in `src/lib/spotify.ts`
- **Theme palettes**: CSS tokens in `src/app/globals.css` — `--congb812-*` is the raw cover palette, `.dark` maps it to semantic tokens
- **Security headers / CSP**: `next.config.ts` (`frame-src https://open.spotify.com` is the only framed origin)

## Contact

**Pham Hoang Phuc** — Front-End Developer

- LinkedIn: [linkedin.com/in/pahopu](https://www.linkedin.com/in/pahopu)
- GitHub: [github.com/pahopu](https://github.com/pahopu)
- Email: hoangphucpham.work@gmail.com

---

<p align="center"><i>© 2026 Pham Hoang Phuc</i></p>
