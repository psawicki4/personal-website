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

- `apps/personal-website` – the app. Pages live in `src/app/pages/<page>` (home, diagram, form, grid, list-page, model-3d). SSR entry: `src/server.ts`, `src/main.server.ts`.
- `libs/personal-website-components` – shared UI components (header, menu, card, diagram nodes, three.js scene, ...).
- `libs/utils` – shared helpers.
- Translations: `apps/personal-website/src/assets/i18n/{pl,en}.json` (Transloco, default `pl`).

## Stack

- Zoneless change detection (the Angular default, no provider needed), client hydration, standalone components.
- State: Angular signals and `@ngrx/signals`.
- UI: Angular Material + CDK, Tailwind CSS 4, SCSS (`src/styles`).
- Notable libs: ag-grid, ng-diagram, three.js, luxon/dayjs.

## Verify every change

Run through Nx, never the underlying tools directly:

- `pnpm nx lint <project>` – projects: `personal-website`, `personal-website-components`, `utils`
- `pnpm nx test <project>` – Vitest
- `pnpm nx build personal-website` – also catches SSR build errors
- `pnpm nx e2e personal-website` – Cypress; slower, run after larger changes

After a batch of fixes, run lint + test for affected projects (`pnpm nx affected -t lint test`) and a build before committing.

## Conventions (Angular best practices)

- Standalone components only; no NgModules.
- `inject()` instead of constructor injection.
- Signal APIs: `input()`, `output()`, `model()`, `viewChild()`, `computed()`, `linkedSignal()`, `resource()`/`httpResource()`. No `@Input`/`@Output` decorators in new code.
- Built-in control flow (`@if`, `@for` with `track`, `@switch`), not `*ngIf`/`*ngFor`.
- No `changeDetection` in components: OnPush is the default since Angular 22. The app is zoneless, so state that drives the view must be a signal (or an observable read via `async`/`toSignal`).
- Prefer signals over RxJS for component state; use RxJS for event streams. Clean up subscriptions with `takeUntilDestroyed()`.
- SSR safety: no direct `window`, `document`, `localStorage` or browser-only APIs during render. Use `afterNextRender`/`afterRenderEffect`, `isPlatformBrowser`, or `DOCUMENT` injection. Heavy browser-only libs (three.js, ag-grid, ng-diagram) must not run on the server.
- Every user-visible string goes through Transloco, with keys in both `pl.json` and `en.json`.
- Lazy-load pages via `loadComponent` in routes.
- Strict typing: no `any`; prefer `unknown` plus narrowing.
- Accessibility: semantic HTML, labels on form controls and icon buttons, keyboard support, sufficient contrast.
- Formatting is Prettier (`printWidth: 120`, single quotes) and runs via lint-staged on commit – do not hand-format against it.
- Shared, reusable UI goes in `libs/personal-website-components`; page-specific code stays in the page folder.

## Code review guidelines

- Rank findings: bug/security > SSR/hydration issue > performance > accessibility > convention/style.
- Record review findings in `review-findings.md` (file, line, severity, fix) so they survive context compaction; tick them off as they are fixed.
- Fix in small batches, verify (see above), commit each batch separately.
