/**
 * Static prerender step, replacing Gatsby's SSG.
 *
 * Runs after `vite build` (client) and `vite build --ssr` (server) and writes
 * one static HTML file per route. This is deliberately hand-rolled: the
 * off-the-shelf Vite SSG plugins still target react-router 6 and pull in
 * unmaintained head-management libraries, whereas React 19 hoists <title> and
 * <meta> to the front of the rendered string on its own, so splitting them off
 * into <head> is all that is actually needed.
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  rmSync,
} from 'node:fs';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const DIST = resolve(ROOT, 'dist');
const SERVER_DIR = resolve(ROOT, 'dist-server');

const HOSTNAME = 'https://www.mlin.ac';
/** Indexable routes. */
const PUBLIC_ROUTES = ['/', '/contact'];
/** Unlisted routes, previously disallowed by gatsby-plugin-robots-txt. */
const PRIVATE_ROUTES = ['/info', '/pogo', '/fc'];
const ROUTES = [...PUBLIC_ROUTES, ...PRIVATE_ROUTES];

const template = readFileSync(resolve(DIST, 'index.html'), 'utf8');
const { render, renderMetaTags } = await import(
  resolve(SERVER_DIR, 'entry-server.js')
);

/**
 * `String.replace` silently no-ops when the marker is missing, which would
 * ship a page with two <title> tags (or no app markup) and a green build.
 * Fail the build instead.
 */
const replaceOnce = (html, marker, replacement) => {
  if (!html.includes(marker)) {
    throw new Error(`prerender: marker not found in index.html: ${marker}`);
  }
  return html.replace(marker, replacement);
};

/** Applies a route's SSR markup and <head> metadata to the built template. */
const renderPage = (route, options = {}) => {
  let html = template;
  // Drop the template's dev-only defaults before injecting route metadata.
  html = replaceOnce(html, '<title>Chris Mlinac - Portfolio</title>', '');
  html = replaceOnce(
    html,
    '<meta name="description" content="My Portfolio" />',
    ''
  );
  html = replaceOnce(
    html,
    '</head>',
    `${renderMetaTags(route, options)}</head>`
  );
  return replaceOnce(
    html,
    '<div id="root"></div>',
    `<div id="root">${render(route)}</div>`
  );
};

/**
 * og:image is an absolute URL that has to resolve on the deployed host, so a
 * stale path (this repo shipped one for years) costs nothing at build time and
 * just yields a blank social card. Check the file is actually in dist/.
 */
const assertMetaImageExists = (html) => {
  const url = html.match(/property="og:image" content="([^"]+)"/)?.[1];
  if (!url?.startsWith(HOSTNAME)) {
    throw new Error(`prerender: unexpected og:image url: ${url}`);
  }
  const path = url.slice(HOSTNAME.length);
  if (!existsSync(resolve(DIST, path.replace(/^\//, '')))) {
    throw new Error(`prerender: og:image ${url} has no file at dist${path}`);
  }
};

for (const route of ROUTES) {
  // Flat files (dist/info.html), not dist/info/index.html: static hosts
  // (Netlify, Vercel, Cloudflare Pages, GitHub Pages) all serve /info from
  // info.html, and unlike the directory form it also resolves under
  // `vite preview`, so the built output can be verified locally.
  const outFile =
    route === '/'
      ? resolve(DIST, 'index.html')
      : resolve(DIST, `${route.slice(1)}.html`);

  const html = renderPage(route);
  if (route === '/') assertMetaImageExists(html);

  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, html);
  console.log(`prerendered ${route}`);
}

// Static hosts serve 404.html for unmatched paths; render the catch-all route
// through a path that cannot match any real route. It gets no canonical url —
// it stands in for every mistyped path, not for /404-not-found.
writeFileSync(
  resolve(DIST, '404.html'),
  renderPage('/404-not-found', { indexable: false })
);
console.log('prerendered 404.html');

// --- sitemap.xml / robots.txt (replacing the two Gatsby plugins) ---
const lastmod = new Date().toISOString().split('T')[0];

writeFileSync(
  resolve(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PUBLIC_ROUTES.map(
  (route) =>
    `  <url>\n    <loc>${HOSTNAME}${route}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`
).join('\n')}
</urlset>
`
);

writeFileSync(
  resolve(DIST, 'robots.txt'),
  `User-agent: *
Allow: /
${PRIVATE_ROUTES.map((route) => `Disallow: ${route}`).join('\n')}

Host: ${HOSTNAME}
Sitemap: ${HOSTNAME}/sitemap.xml
`
);
console.log('generated sitemap.xml and robots.txt');

rmSync(SERVER_DIR, { recursive: true, force: true });
