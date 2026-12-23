import { defineConfig } from '@playwright/test';

const PORT = 4173;
const RESEND_PORT = 4174;

/** A kész buildet teszteli, a gépre telepített Chrome-mal. A Resend helyén helyi próbaszerver áll, levél nem megy ki. */
export default defineConfig({
  testDir: 'tests/browser',
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: { baseURL: `http://localhost:${PORT}`, channel: 'chrome' },
  webServer: [
    { command: 'node tests/browser/fake-resend.mjs', port: RESEND_PORT, env: { PORT: String(RESEND_PORT) } },
    {
      command: 'node scripts/preview.mjs',
      port: PORT,
      env: {
        PORT: String(PORT),
        RESEND_BASE_URL: `http://localhost:${RESEND_PORT}`,
        RESEND_API_KEY: 're_teszt',
        CONTACT_FROM: 'Teszt <teszt@example.com>',
        CONTACT_TO: 'cel@example.com',
      },
    },
  ],
});
