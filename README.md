# Portfolio

Welcome to my portfolio. It plays on the screen of a graphing calculator, and is built with Vite, React and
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

The whole site plays on the screen of a graphing calculator. The jobs come by
backwards on a full-window LCD, one screen that is worked by keys below it: Back,
one that plays the scene, and Next. Swiping sideways and the arrow keys do the
same. After the last scene the camera pulls back to show the calculator it was all
on. Scrolling is never animated or taken over. It goes straight to the
calculator, and below that to the same career written out as a plain list.

- `src/lcd/` is the display. `screen.ts` is a one-bit pixel buffer, `panel.ts` shows
  it with the slow fade of a real LCD, `scenes.ts` draws one scene per result, and
  `stage.ts` shows and plays the one that `Story.tsx` asks for. There are at least 100,000 LCD
  pixels in any window, so the 20,000 items in one scene always fit.
- `src/calculator/` is the calculator at the end: arithmetic, a graph and a game,
  as pure functions. Every key has to do something.
- `content/story.ts` holds the text of the scenes and `content/jobs.ts` the list on
  paper. The figures are real; anything made up says so.
- All text is ordinary HTML. The LCD is decoration, hidden from screen readers.
- With reduced motion nothing moves: playing a scene shows how it ends.
- `<Placeholder>` marks a gap only Chris can fill. None should be left when this
  goes live.

Plain Sass, no framework:

- `abstracts/_variables.scss` holds the design tokens and the backlight colour of
  each scene. `_functions.scss` exposes the tokens as `palette()`, `size()`,
  `font()` and `motion()`. A misspelt key fails the build.
- `surface()` in `abstracts/_mixins.scss` sets a background and the ink on it.
  Buttons and focus rings pick both up through `--ink` and `--paper`.

## Deployment

The host must be configured to build with `pnpm build` and publish the `dist/`
directory.
