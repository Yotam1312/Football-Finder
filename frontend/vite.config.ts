import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Vite configuration for Football Finder frontend
export default defineConfig({
  plugins: [
    react(),
    // Tailwind CSS v4 — no tailwind.config.js needed, all templates are auto-discovered
    tailwindcss(),
  ],
  server: {
    // Proxy /api/* requests to the backend during development.
    // Without this, the browser would try to fetch from port 5173 (frontend)
    // instead of port 3000 (backend), causing CORS errors.
    proxy: {
      '/api': 'http://localhost:3001',
      // Locally saved photo uploads are served by the backend too
      '/uploads': 'http://localhost:3001',
    },
  },
  // Vitest (npm test) — runs component tests in a fake browser (jsdom).
  // Test files live next to the code they test: Foo.tsx → Foo.test.tsx
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    // The first (cold) run can take ~3 s per test on a busy machine; the default limit is 5 s
    testTimeout: 10000,
  },
});
