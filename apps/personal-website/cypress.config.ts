import { nxE2EPreset } from '@nx/cypress/plugins/cypress-preset';
import { defineConfig } from 'cypress';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  e2e: {
    ...(nxE2EPreset(fileURLToPath(import.meta.url), {
      cypressDir: 'cypress',
      bundler: 'vite',
      webServerCommands: {
        default: 'pnpm exec nx serve personal-website',
        production: 'pnpm exec nx serve personal-website --configuration=production',
      },
    }) as Cypress.EndToEndConfigOptions),
    baseUrl: 'http://localhost:4200',
    defaultBrowser: 'chrome',
    defaultCommandTimeout: 10_000,
    viewportWidth: 1600,
    viewportHeight: 900,
  },
});
