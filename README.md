# Portfolio

Welcome to my portfolio. It's one page of small demos, built with Vite, React and
TypeScript. You can visit it live on the web at [mlin.ac](https://www.mlin.ac).

## Requirements

- Node 22+ (see `.nvmrc` — Node 24 is what CI treats as current)
- pnpm (pinned via the `packageManager` field; `corepack enable` will fetch it)

## Running and building

```bash
pnpm install
pnpm dev
```

The dev server runs at [`localhost:5173`](http://localhost:5173).

| Command                        | What it does                                       |
| ------------------------------ | -------------------------------------------------- |
| `pnpm dev`                     | Vite dev server                                    |
| `pnpm build`                   | Client build, SSR build, then prerender to `dist/` |
| `pnpm preview`                 | Serve the built `dist/` locally                    |
| `pnpm test`                    | Vitest suite                                       |
| `pnpm lint` / `pnpm typecheck` | ESLint / `tsc --noEmit`                            |

## How the build works

`pnpm build` runs three steps:

1. `vite build` — the client bundle.
2. `vite build --ssr src/entry-server.tsx` — a server bundle used only at build time.
3. `node scripts/prerender.mjs` — renders every route to static HTML (`dist/index.html`,
   `dist/info.html`, …), plus `404.html`, `sitemap.xml` and `robots.txt`.

Pages are emitted as flat files (`dist/info.html`, not `dist/info/index.html`) so that
`/info` resolves both on static hosts and under `pnpm preview`.

`<head>` metadata is generated at build time by `src/config/seo.ts`, not by a React
component. React's `renderToString` hoists `<title>`/`<meta>` into the _container_
markup and expects them there when hydrating, while a client render hoists them into
`<head>` — so rendering metadata through React and relocating it for crawlers causes a
hydration mismatch. Every route here is entered by direct URL, so the build owns it.

## Design

One long page, told backwards from the current job to a graphing calculator. It
opens as that calculator's screen, which dissolves into a poster. Each job is a
flat poster too, with a tab for every result that can be tried. The palette
follows Otl Aicher's posters for the 1972 Olympics in Munich, and the palace is a
photo of Nymphenburg reduced to those colours.

Two cats live on it. Jackson sleeps. Johnny walks on the name and on the line each
job stands on, follows the mouse, and jumps onto whatever gets pressed.

- `content/jobs.ts` holds the text and figures for each job. The figures are real;
  where a demo makes something up, its `demoNote` says so.
- `components/demos/` has one component per demo. Each one has to make sense before
  it is touched, work by keyboard and respect reduced motion.
- `lcd/` draws everything made of big pixels: `hero.ts` the calculator on top of the
  poster, `walk.ts` Johnny on a job's line (he can stand on any `data-perch`), and
  `screen.ts` and `panel.ts` the calculator's screen. It is all decoration, hidden
  from screen readers, and it stands still with reduced motion.
- `calculator/` is the calculator itself, with a game on PRGM.
- `data-surface` marks the sections that the menu takes its colours from.

Plain Sass, no framework:

- `abstracts/_variables.scss` holds the design tokens and `_functions.scss` exposes
  them as `palette()`, `size()`, `font()` and `motion()`. A misspelt key fails the
  build.
- `poster()` in `abstracts/_mixins.scss` sets a background and the ink on it.
  Buttons and focus rings pick both up through `--ink` and `--paper`.

## Deployment

The host must be configured to build with `pnpm build` and publish the `dist/`
directory.
