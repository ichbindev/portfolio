import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * `appType: 'mpa'` turns off Vite's history fallback, which is what makes
 * `vite preview` serve the real prerendered file for each route. It also turns
 * it off for `vite dev`, where the per-route HTML files do not exist yet — so
 * every route but `/` would 404. Restore the fallback for the dev server only.
 */
const devHistoryFallback = (): Plugin => ({
  name: 'dev-history-fallback',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      // @types/node is not installed, so the request is typed structurally.
      const request = req as unknown as {
        url?: string;
        method?: string;
        headers: { accept?: string };
      };
      const path = (request.url ?? '').split('?')[0];
      const isNavigation =
        request.method === 'GET' &&
        request.headers.accept?.includes('text/html') === true &&
        // Vite internals (/@vite/client, /@react-refresh) and any request
        // that names a file are left alone.
        !path.startsWith('/@') &&
        !/\.[^/]+$/.test(path);

      if (isNavigation) {
        request.url = '/index.html';
      }
      next();
    });
  },
});

export default defineConfig({
  // The build emits one prerendered HTML file per route, so this is a static
  // multi-page site, not an SPA. Without this, `vite preview` serves the SPA
  // fallback (index.html) for every path and hides prerender/hydration bugs.
  appType: 'mpa',
  plugins: [react(), devHistoryFallback()],
  css: {
    preprocessorOptions: {
      scss: {
        // The vendored HTML5 UP / skel stylesheets under src/assets/scss/libs
        // still use `@import` and `100% / $columns` slash division. Both are
        // deprecated in Dart Sass and removed in 3.0. Rewriting ~1000 lines of
        // vendored code is out of scope; silence the noise until then.
        silenceDeprecations: [
          'import',
          'slash-div',
          'global-builtin',
          'color-functions',
          'if-function',
          'elseif',
          'new-global',
        ],
      },
    },
  },
  server: {
    proxy: {
      '/lambda': {
        target: 'https://d5o2rd8lqa.execute-api.us-east-1.amazonaws.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/lambda/, ''),
      },
    },
  },
});
