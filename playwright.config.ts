import { defineConfig, devices } from '@playwright/test';

// Prueba de punta a punta: navegador real + React (Vite) + NestJS + Postgres.
// Requiere Postgres corriendo y las migraciones aplicadas (ver README).
const KITCHEN_PIN = process.env.KITCHEN_PIN ?? 'pin-de-pruebas-e2e';

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
    locale: 'es-EC',
    timezoneId: 'America/Guayaquil',
  },
  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'] } },
    { name: 'celular', use: { ...devices['Pixel 7'] } },
  ],
  webServer: [
    {
      command: 'npm run start -w @don-camaron/api',
      url: 'http://localhost:3000/api/health',
      reuseExistingServer: !process.env.CI,
      env: { KITCHEN_PIN, PORT: '3000', WEB_ORIGIN: 'http://localhost:5173' },
    },
    {
      command: 'npm run dev -w @don-camaron/web',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
    },
  ],
});
