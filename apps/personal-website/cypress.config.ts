import { nxE2EPreset } from '@nx/cypress/plugins/cypress-preset';
import { defineConfig } from 'cypress';
import { fileURLToPath } from 'node:url';

const nxConfig = nxE2EPreset(fileURLToPath(import.meta.url), {
  cypressDir: 'cypress',
  bundler: 'vite',
  // The tests check the website that people get, so they need the production build and its server
  webServerCommands: { default: 'pnpm exec nx server personal-website' },
}) as Cypress.EndToEndConfigOptions;

export default defineConfig({
  e2e: {
    ...nxConfig,
    baseUrl: 'http://localhost:4200',
    defaultBrowser: 'chrome',
    defaultCommandTimeout: 10_000,
    viewportWidth: 1600,
    viewportHeight: 900,
    downloadsFolder: '../../dist/cypress/apps/personal-website/downloads',
    setupNodeEvents(on, config) {
      on('before:browser:launch', ({ family }, options) => {
        if (family === 'chromium') {
          // Lets Chrome draw WebGL without a graphics card, for example on GitHub Actions
          options.args.push('--enable-unsafe-swiftshader');
        }
        return options;
      });
      return nxConfig.setupNodeEvents?.(on, config);
    },
  },
});
