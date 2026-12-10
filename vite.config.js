import { defineConfig } from 'vite';

// base './' keeps every asset path relative, so the build works on
// GitHub Pages under /<repo>/ as well as on any custom domain.
export default defineConfig({
  base: './',
  build: { target: 'es2019', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
});
