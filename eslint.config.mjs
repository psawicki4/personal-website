import nx from '@nx/eslint-plugin';
import tseslint from 'typescript-eslint';

const typeChecked = [...tseslint.configs.strictTypeChecked, ...tseslint.configs.stylisticTypeChecked];

/** Selectors of components and directives start with the prefix of their project. */
export const selectorPrefix = (prefix) => ({
  files: ['**/*.ts'],
  // Fakes in tests take the place of components from other projects
  ignores: ['**/*.spec.ts'],
  rules: {
    '@angular-eslint/component-selector': ['error', { type: 'element', prefix, style: 'kebab-case' }],
    '@angular-eslint/directive-selector': ['error', { type: 'attribute', prefix, style: 'camelCase' }],
  },
});

export default [
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  ...nx.configs['flat/javascript'],
  ...nx.configs['flat/angular'],
  ...nx.configs['flat/angular-template'],
  ...typeChecked.map((config) => ({ ...config, files: ['**/*.ts'] })),
  {
    ignores: ['**/dist', '**/out-tsc', '**/vitest.config.*.timestamp*'],
  },
  {
    files: ['**/*.ts', '**/*.mts', '**/*.js', '**/*.mjs'],
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          allow: [String.raw`^.*/eslint\.config\.mjs$`],
          depConstraints: [
            { sourceTag: 'app', onlyDependOnLibsWithTags: ['ui', 'utils'] },
            { sourceTag: 'ui', onlyDependOnLibsWithTags: ['ui', 'utils'] },
            { sourceTag: 'utils', onlyDependOnLibsWithTags: ['utils'] },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.ts'],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      '@angular-eslint/computed-must-return': 'error',
      '@angular-eslint/no-async-lifecycle-method': 'error',
      '@angular-eslint/no-duplicates-in-metadata-arrays': 'error',
      '@angular-eslint/no-implicit-take-until-destroyed': 'error',
      '@angular-eslint/no-uncalled-signals': 'error',
      '@angular-eslint/prefer-host-metadata-property': 'error',
      // OnPush is the default since Angular 22, so writing it down is noise
      '@angular-eslint/prefer-on-push-component-change-detection': ['error', { allowExplicitOnPush: false }],
      '@angular-eslint/prefer-output-readonly': 'error',
      '@angular-eslint/prefer-service-decorator': 'error',
      '@angular-eslint/prefer-signal-model': 'error',
      '@angular-eslint/prefer-signals': 'error',
      '@angular-eslint/reactive-context-must-read-signal': 'error',
      '@angular-eslint/relative-url-prefix': 'error',
      '@angular-eslint/sort-lifecycle-methods': 'error',
      '@angular-eslint/use-lifecycle-interface': 'error',

      '@typescript-eslint/explicit-member-accessibility': ['error', { accessibility: 'no-public' }],
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
      '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }],
      // Angular Material takes its options as object literals typed with a class
      '@typescript-eslint/no-unsafe-class-instance-assignment': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/prefer-readonly': 'error',
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
    },
  },
  {
    // Still to be rewritten, then these files follow the same rules as the rest
    files: [
      '**/pages/{diagram,form,grid,list-page}/**/*.ts',
      'src/lib/{diagram,list}/**/*.ts',
      'libs/*/src/lib/{diagram,list}/**/*.ts',
      '**/list-item-template.directive.ts',
    ],
    rules: Object.fromEntries(
      typeChecked
        .flatMap(({ rules }) => Object.entries(rules ?? {}))
        .filter(([, level]) => level !== 'off')
        .map(([name]) => [name, 'warn'])
    ),
  },
  {
    files: ['**/*.html'],
    rules: {
      '@angular-eslint/template/button-has-type': 'error',
      '@angular-eslint/template/no-any': 'error',
      '@angular-eslint/template/no-duplicate-attributes': 'error',
      '@angular-eslint/template/no-empty-control-flow': 'error',
      '@angular-eslint/template/no-interpolation-in-attributes': 'error',
      '@angular-eslint/template/no-non-null-assertion': 'error',
      '@angular-eslint/template/no-positive-tabindex': 'error',
      '@angular-eslint/template/prefer-at-else': 'error',
      '@angular-eslint/template/prefer-at-empty': 'error',
      '@angular-eslint/template/prefer-class-binding': 'error',
      '@angular-eslint/template/prefer-contextual-for-variables': 'error',
      '@angular-eslint/template/prefer-self-closing-tags': 'error',
      // A static id would also become an attribute, repeated in every node of the diagram
      '@angular-eslint/template/prefer-static-string-properties': ['error', { ignore: ['id'] }],
      '@angular-eslint/template/prefer-style-binding': 'error',
      '@angular-eslint/template/prefer-template-literal': 'error',
    },
  },
];
