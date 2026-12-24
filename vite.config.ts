import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // The build emits one prerendered HTML file per route, so this is a static
  // multi-page site, not an SPA. Without this, `vite preview` serves the SPA
  // fallback (index.html) for every path and hides prerender/hydration bugs.
  appType: 'mpa',
  plugins: [react()],
});
