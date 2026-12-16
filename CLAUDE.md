<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

## General Guidelines for working with Nx

- For navigating/exploring the workspace, invoke the `nx-workspace` skill first - it has patterns for querying projects, targets, and dependencies
- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- Prefix nx commands with the workspace's package manager (e.g., `pnpm nx build`, `npm exec nx test`) - avoids using globally installed CLI
- You have access to the Nx MCP server and its tools, use them to help the user
- For Nx plugin best practices, check `node_modules/@nx/<plugin>/PLUGIN.md`. Not all plugins have this file - proceed without it if unavailable.
- NEVER guess CLI flags - always check nx_docs or `--help` first when unsure

## Scaffolding & Generators

- For scaffolding tasks (creating apps, libs, project structure, setup), ALWAYS invoke the `nx-generate` skill FIRST before exploring or calling MCP tools

## When to use nx_docs

- USE for: advanced config options, unfamiliar flags, migration guides, plugin configuration, edge cases
- DON'T USE for: basic generator syntax (`nx g @nx/react:app`), standard commands, things you already know
- The `nx-generate` skill handles generator discovery internally - don't call nx_docs just to look up generator syntax

<!-- nx configuration end-->

# Project: personal website (psawicki.dev)

Angular 22 portfolio site with SSR, in an Nx monorepo. Package manager: pnpm.

## Structure

- `apps/personal-website` – the app. Pages live in `src/app/pages/<page>` (home, diagram, form, grid, list-page, model-3d, not-found). SSR entry: `src/server.ts`, `src/main.server.ts`.
- `apps/personal-website/public` – files copied to the website as they are (fonts, 3D models, `sitemap.xml`, ...).
- `libs/personal-website-components` – shared UI components (header, menu, card, list, 3D model viewer, ...). It has several entry points, see "Bundles and loading".
- `libs/utils` – code without UI: the language and metadata of the page, small helpers. `utils/testing` is only for tests.
- Translations: `apps/personal-website/src/assets/i18n/{pl,en}.json` (Transloco, default `pl`). Both languages share one address, and the server always renders Polish.

## Stack

- Zoneless change detection (the Angular default, no provider needed), client hydration, standalone components.
- State: Angular signals and `@ngrx/signals`.
- UI: Angular Material + CDK, Tailwind CSS 4, SCSS (`src/styles`).
- Notable libs: ag-grid, ng-diagram, three.js, luxon.

## Verify every change

Run through Nx, never the underlying tools directly:

- `pnpm nx lint <project>` – projects: `personal-website`, `personal-website-components`, `utils`
- `pnpm nx typecheck <project>` – types, also in tests
- `pnpm nx test <project>` – Vitest
- `pnpm nx build personal-website` – also catches SSR build errors
- `pnpm nx e2e personal-website` – builds the app and runs Cypress against the production server; slower, run after larger changes, port 4200 must be free

After a batch of fixes, run `pnpm nx affected -t lint typecheck test` and a build before committing. CI runs only for pull requests and `main`, so a pushed branch alone is not checked.

The production server keeps pages in memory: restart it after every build.

## Conventions (Angular best practices)

- Standalone components only; no NgModules.
- `inject()` instead of constructor injection.
- Signal APIs: `input()`, `output()`, `model()`, `viewChild()`, `computed()`, `linkedSignal()`, `resource()`/`httpResource()`. No `@Input`/`@Output` decorators in new code.
- Built-in control flow (`@if`, `@for` with `track`, `@switch`), not `*ngIf`/`*ngFor`.
- No `changeDetection` in components: OnPush is the default since Angular 22. The app is zoneless, so state that drives the view must be a signal (or an observable read via `async`/`toSignal`).
- A writable signal is never public (except `model()`): expose it read-only and change it through methods. Derived values are `computed()`, not getters. `effect()` only synchronises with code outside Angular, it never copies state.
- Prefer signals over RxJS for component state; use RxJS for event streams. Clean up subscriptions with `takeUntilDestroyed()`.
- `protected` for members that only the template or `host` uses, `private` for internal ones, `readonly` wherever possible. Public are only inputs, outputs and what other classes use.
- Strict typing: no `any`; prefer `unknown` plus narrowing. Data from an API or `localStorage` is `unknown` until it is checked.
- A failed request or file is always visible to the user, with a way to try again. No floating promises.
- SSR safety: no direct `window`, `document`, `localStorage` or browser-only APIs during render. Use `afterNextRender`/`afterRenderEffect`, `isPlatformBrowser`, or `DOCUMENT` injection. Heavy browser-only libs (three.js, ag-grid, ng-diagram) must not run on the server.
- Every user-visible string goes through Transloco, with keys in both `pl.json` and `en.json`.
- Lazy-load pages via `loadComponent` in routes.
- Accessibility: semantic HTML, labels on form controls and icon buttons, keyboard support, sufficient contrast.
- Layout: pages use container queries (`@3xl:`, not `lg:`), because the menu takes a part of the window. `layout.cy.ts` checks that nothing sticks out from 320 px up.
- Formatting is Prettier (`printWidth: 120`, single quotes) and runs via lint-staged on commit – do not hand-format against it.
- Shared, reusable UI goes in `libs/personal-website-components`, code without UI in `libs/utils`; page-specific code stays in the page folder. The main folder of the app keeps only `app.*` files and `translation-loader.ts`, which can't move because it loads the texts of the app.

## Bundles and loading

- The bundler splits code by whole files, so everything exported from the main entry of `personal-website-components` is downloaded on every page. A part that is heavy or used by one page needs its own entry, like `/list` or `/model-viewer`: a file in `src` and a path in `tsconfig.base.json`.
- Code that runs at startup (`app.config.ts`, `app.component.ts`) may use the main entry only inside `@defer`.
- `loading.cy.ts` checks which heavy libraries every page downloads, and budgets in `project.json` guard the size.
- `hydrate on idle` always needs a time limit, like `idle(1s)`. A device that barely keeps up with a 3D scene is never idle, and neither is the CI, which has no graphics card.
- Angular repeats the clicks made before the page has started, but loses those in a part that was hydrated earlier. A part with buttons waits for `started()` from `app.component.ts`. The start should be short, so heavy things load after it: `@defer` uses `on viewport`, and the 3D viewer loads models in a `stream`, because a `loader` of a `resource` prolongs the start.
- After a deployment the server has only the newest files, so a page opened earlier can't load the rest of its own. The router handles it (`open-from-server.ts`). A `@defer` block that would leave an empty place needs `@error { <lib-defer-error /> }`, and a service from `injectAsync()` needs `reloadPage()` when it doesn't load.

## 3D models

- Optimize a new file with glTF-Transform, installed globally: `gltf-transform optimize <in> <out> --compress meshopt --texture-compress webp --texture-size 1024`. The tool leaves some waste to remove by hand: repeated cycles of an animation, tangents of morph targets (three.js ignores them) and `KHR_materials_transmission`, which draws the whole scene twice.
- The size of a model on the screen depends on the height of the canvas. On the home page a model wider than 0.41 of that height doesn't fit its column on laptops. The koi takes 0.49 on purpose: in windows of 800–1020 and 1130–1540 px its tail and mouth are cut when it is seen from the side. This is left for later, so don't make it smaller.
- three.js compiles shaders when it draws something for the first time, on Windows for almost a second. Draw every new effect through `compileShaders()` first, it compiles them in the background.

## Deployment (Vercel)

- The CDN serves prerendered pages from `dist/apps/personal-website/browser`. Every address without a file goes to the server in `api/index.js`, which answers with the "not found" page, or with a short 404 that nobody caches when a file is missing.
- The rewrite in `vercel.json` must catch everything (`/(.*)`). The Vercel project uses the "Angular" preset, which answers whatever is left with the home page and status 200, and the header rules would cache it as a script for a year.
- `src/1index1.html` must keep its name. With `index.html` Angular adds an empty `index.csr.html` to the public folder, and Vercel could serve it as the home page.
- Files in `public/assets` have no hash in their names and stay in the browser cache for a week: when the content changes, change the name too.

## Tests

- Unit tests use a component through the DOM, by roles and labels, with texts from `provideTranslocoTesting()`. They don't call its methods.
- Every bug fix comes with a test that fails without it.
- E2e tests open pages with `visitPage()`, which waits for hydration. An error in the browser console fails the test.
- `vi.mock` works only in the libraries. In the app use `vi.stubGlobal` or a provider. Tests of the libraries can't replace `location`.

## Code review guidelines

- Rank findings: bug/security > SSR/hydration issue > performance > accessibility > convention/style.
- Record review findings in `review-findings.md` (file, line, severity, fix) so they survive context compaction; tick them off as they are fixed. The file stays local, don't commit it.
- Fix in small batches, verify (see above), commit each batch separately.
