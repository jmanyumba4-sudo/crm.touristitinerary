import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Converts Vite's injected stylesheet link into a non-blocking preload + async
 * stylesheet load so the initial paint is not delayed by CSS network requests.
 */
function asyncStylesheetPlugin(): Plugin {
  return {
    name: 'async-stylesheet',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml(html) {
      return html.replace(
        /<link rel="stylesheet" crossorigin href="(\/assets\/[^"]+\.css)">/g,
        [
          '<link rel="preload" as="style" crossorigin href="$1" />',
          '<link rel="stylesheet" crossorigin href="$1" media="print" onload="this.media=\'all\'" />',
          '<noscript><link rel="stylesheet" crossorigin href="$1" /></noscript>',
        ].join('\n    ')
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), asyncStylesheetPlugin()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          icons: ['lucide-react'],
        },
      },
    },
  },
});
