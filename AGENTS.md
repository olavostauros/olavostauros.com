# AGENTS.md — olavostauros.com

Instructions for any agent working in this directory. Read this file fully
before doing anything, then read `docs/MISSION.md` and
`docs/SPECIFICATION.md`. There is no CLAUDE.md here on purpose; this file is
the context.

## 1. What this is

Olavo de Vilhena Lima's personal portfolio. Lead with his current role at
Jotha Prime, papiro's finalist recognition at Hack Brasil and direct access
to papiro and Usher. Show his open source work separately.

Use the approved 2026-12-19 audit, Olavo's professional profile and the
verified public sources in `docs/SPECIFICATION.md` for copy. Keep campaign
materials out of this repository. Don't edit files in
`operation-get-a-job/` from here.

## 2. Stack

- **Astro 7** with static output, and **React 19** through `@astrojs/react`
  for interactive islands only. Everything that doesn't need JavaScript is
  an `.astro` component.
- **TypeScript**, strict.
- **npm** as the package manager (pnpm isn't installed). Node is pinned in
  `mise.toml`.
- **Tailwind CSS 4** through the `@tailwindcss/vite` plugin. Design tokens
  (colors, fonts, spacing) live in `@theme` in `src/styles/global.css`, so
  components use utility classes and never hard-code a hex value. Use
  Tailwind in both `.astro` and React components.

Commands:

```
npm ci
npm run dev       # http://localhost:4321
npm run build     # static output in dist/
npm run preview
npm run check     # astro check (types)
npm test          # after building
npm run test:browser
```

## 3. Layout

```
AGENTS.md                this file
docs/MISSION.md          why the site exists, who reads it, what success is
docs/SPECIFICATION.md    pages, sections, components, requirements, open questions
src/
  pages/                 index.astro and 404.astro
  components/            .astro components; React islands in components/islands/
  data/facts.ts          every number shown on the site, with source and date
  layouts/               the base layout (head, meta, fonts)
  styles/global.css      Tailwind import, @theme tokens, base styles
public/                  static files (illustrations, favicon, sharing image)
```

## 4. Rules

- **Copy is in Brazilian Portuguese**, short, specific and without hype.
  Code, comments and docs are in English.
- **The company is "Jotha Prime"**, spelled J-O-T-H-A. Never "Jhota". Check
  every URL, title and alt text.
- **Call him Caúca.** Not "CTIO" or "COO" (his titles differ between
  Instagram and LinkedIn).
- **Every number comes from `src/data/facts.ts`**, and every entry there has
  a source and the date it was checked. Verify the source before changing
  a date. Never type a number into a component. Never show a number nobody
  checked within the week before sending.
- **Plantão:** say "extraídas e validadas", never "publicadas". Say "cerca
  de 30 horas", never "menos de 30" or "32". **No Plantão link at all**
  (2026-10-12): the public repo still names the private codename and is
  being scrubbed, and the site only shows fictitious examples. Link neither
  until the repo is scrubbed and Olavo says so.
- **Usher:** say "corte automático de gasto quando bate o orçamento", and
  **never show a R$ figure**: Grafana has no cost panel and R$ 15/day is only
  a target. The public API `api.eventolivre.com` may be linked; the repo is
  private and may not.
- **oikos:** the agents' PRs are "abertos", never "aceitos". Olavo's own
  merged PRs are a separate number; keep the two apart.
- **Never** link or name any private repo (Plantão's database repo has an
  internal codename; see `operation-get-a-job/AGENTS.md`), host, IP,
  tailnet, `.env`, dashboard URL or database dump. Don't mention Caúca's or
  Thalita's personal life (family, health), even though it's public.
- **The private codename never appears in this repo** (2026-10-12): no file,
  comment, commit message, alt text or build output, and that includes
  tests and check scripts.
- **The pitch page is retired.** Both forms of `/jotha-prime-pitch` must
  return a 404 with `noindex, nofollow`. Keep it out of links and redirects.
- **No tracking or third-party scripts** (analytics, pixels, chat widgets)
  unless Olavo asks for them. The one exception is the YouTube embed, and it
  loads only after the visitor taps play.
- **Hosting is GitHub Pages**, from the public repo
  `olavostauros/olavostauros.com`. Anything committed is public, so
  nothing from `operation-get-a-job/` (dossiers, strategy, prices) goes in
  the repo.
- **Mobile first.** Test at 375 px width first, including access from
  Instagram's in-app browser when available.
- **Never deploy, push, or change DNS** without Olavo's go-ahead. Build and
  preview locally, then ask.
- When a decision is made, record it in `docs/SPECIFICATION.md` (section
  "Decisions") with its date.
