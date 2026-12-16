# Personal website

The source code of [psawicki.dev](https://www.psawicki.dev), my portfolio with a set of interactive demos. It is my playground for modern front-end techniques: Angular 22, server-side rendering and signals, in Polish and English.

![Four pages of the website: the home page, the 3D viewer, the diagram builder and the data grid](.github/screenshot.webp)

![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![Nx](https://img.shields.io/badge/Nx-24-00384C?logo=nx&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Angular Material](https://img.shields.io/badge/Angular%20Material-22-3f51b5?logo=angular&logoColor=white)
![NgRx Signals](https://img.shields.io/badge/NgRx%20Signals-22-BA2BD2?logo=ngrx&logoColor=white)
![three.js](https://img.shields.io/badge/three.js-0.185-000000?logo=threedotjs&logoColor=white)
![Cypress](https://img.shields.io/badge/Cypress-16-69D3A7?logo=cypress&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-4-00FF74?logo=vitest&logoColor=white)
![Transloco](https://img.shields.io/badge/Transloco-8-05ccfa?logo=transloco&logoColor=white)

![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=psawicki4_psawicki4.github.io&metric=alert_status)
![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=psawicki4_psawicki4.github.io&metric=security_rating)
![Reliability Rating](https://sonarcloud.io/api/project_badges/measure?project=psawicki4_psawicki4.github.io&metric=reliability_rating)
![Maintainability Rating](https://sonarcloud.io/api/project_badges/measure?project=psawicki4_psawicki4.github.io&metric=sqale_rating)
![Bugs](https://sonarcloud.io/api/project_badges/measure?project=psawicki4_psawicki4.github.io&metric=bugs)
![Code Smells](https://sonarcloud.io/api/project_badges/measure?project=psawicki4_psawicki4.github.io&metric=code_smells)

## Demos

| Page                                                   | What it shows                                                                                                               |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| [3D visualization](https://www.psawicki.dev/model-3d)  | three.js: animated models, a camera for mouse, touch and keyboard, shaders compiled without blocking the page               |
| [Diagram builder](https://www.psawicki.dev/diagram)    | ng-diagram: a palette with drag and drop, own nodes and connections, forms for their properties                             |
| [Dynamic form](https://www.psawicki.dev/form)          | Signal Forms: validation in a schema, rules that join several fields, Angular Material controls, dates with Luxon           |
| [Advanced data grid](https://www.psawicki.dev/grid)    | AG Grid: filters, columns that remember their layout, export to CSV, data from `httpResource`                               |
| [Infinite virtual list](https://www.psawicki.dev/list) | Angular CDK and NgRx Signals: a list that loads while it is scrolled, with full support for the keyboard and screen readers |

## Getting started

You need Node.js 26 and [pnpm](https://pnpm.io/installation).

```bash
pnpm install
pnpm start
```

The website opens at http://localhost:4200.

| Command              | What it does                                                                 |
| -------------------- | ---------------------------------------------------------------------------- |
| `pnpm run lint`      | ESLint for all projects                                                      |
| `pnpm run typecheck` | Types in all projects, also in tests                                         |
| `pnpm test`          | Unit tests (Vitest)                                                          |
| `pnpm run build`     | Production build                                                             |
| `pnpm run server`    | Builds the website and starts the production server at http://localhost:4200 |
| `pnpm run e2e:prod`  | Builds the website and runs Cypress tests against the production server      |

## Architecture

An Nx monorepo with three projects. Lint guards the direction of imports: the app may use both libraries, and the components may use `utils`.

```
apps/personal-website              the app, every page in its own folder in src/app/pages
libs/personal-website-components   user interface shared by pages
libs/utils                         language and metadata of the page, small helpers
```

- **Rendering.** All pages are prerendered during the build and hydrated in the browser. The server renders only what can't be known earlier, which is the "not found" page.
- **Only the code that a page needs.** Pages are lazy, and three.js, ng-diagram and AG Grid load in `@defer` blocks from their own chunks. An e2e test checks which libraries every page downloads.
- **State.** Signals everywhere, without zone.js. The list of rooms uses an NgRx Signals store, requests use `resource` and `httpResource`.
- **Languages.** Polish and English share addresses. Pages are prerendered in Polish, the other language loads on demand with Transloco.
- **Accessibility.** Every page is checked by axe in both languages and fits screens from 320 px. The list, the 3D viewer and the palette of the diagram have their own support for the keyboard.
- **Tests.** Unit tests use the page like a person does, by labels and roles. E2e tests run against the production build, and an error in the browser console fails them.

## Deployment

Vercel builds the website from `main`. Its CDN serves the prerendered pages, and the function in `api/index.js` answers addresses that have no file.

The template of the page is called `1index1.html` on purpose. With `index.html` Angular would add an empty `index.csr.html` to the public folder, and Vercel could serve it as the home page.

## License

The code is available under the [MIT license](LICENSE). It doesn't cover the work of other authors: the 3D models, the background image and the fonts keep their own licenses. The website names the authors of the models and of the background next to them or in the footer. The models are modified: compressed and simplified, so they load faster.
