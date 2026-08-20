import { defineConfig } from 'vite';

/**
 * Vite powers the dev server + production build for the CV site.
 * `base: './'` keeps every asset reference relative so the site also works
 * when served from a sub-path (e.g. GitHub Pages `username.github.io/<repo>`).
 */
export default defineConfig({
  base: './',
  server: {
    open: true,
    port: 5173,
    host: true,
  },
  preview: {
    port: 5173,
    host: true,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    rollupOptions: {
      input: {
        main: './index.html',
        resume: './resume.html',
      },
      output: {
        manualChunks(id) {
          if (id.includes('jquery')) return 'jquery';
          return null;
        },
      },
    },
  },
});
