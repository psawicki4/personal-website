import cypress from 'eslint-plugin-cypress';
import baseConfig, { selectorPrefix } from '../../eslint.config.mjs';

export default [
  ...baseConfig,
  selectorPrefix('psa'),
  {
    // The page around the app is plain HTML, the rules for Angular templates would break it
    ignores: ['src/1index1.html'],
  },
  {
    files: ['cypress/**/*.ts'],
    ...cypress.configs.recommended,
  },
];
