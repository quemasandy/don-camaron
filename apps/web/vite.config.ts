/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const shared = fileURLToPath(new URL('../../packages/shared/src/index.ts', import.meta.url));

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // En modo demo (vista previa sin servidor) los archivos usan rutas relativas.
  base: mode === 'demo' ? './' : '/',
  resolve: {
    // Usamos el código fuente del paquete compartido directamente, sin compilarlo antes.
    alias: { '@don-camaron/shared': shared },
  },
  server: {
    port: 5173,
    // En desarrollo, /api va al servidor NestJS y así no hay problemas de CORS.
    proxy: { '/api': process.env.VITE_PROXY_TARGET ?? 'http://localhost:3000' },
  },
  build: { outDir: mode === 'demo' ? 'dist-demo' : 'dist' },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
}));
