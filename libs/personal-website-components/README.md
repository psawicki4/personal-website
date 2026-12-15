# personal-website-components

User interface shared by the pages of the website.

| Import                                     | What is inside                                                                                   |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `personal-website-components`              | header, menu, language switch, card, spinner, messages about errors, "rotate your phone" message |
| `personal-website-components/icons`        | SVG icons registered when the app starts                                                         |
| `personal-website-components/list`         | virtual list with support for the keyboard and screen readers                                    |
| `personal-website-components/model-viewer` | viewer of 3D models, brings three.js along                                                       |

The bundler splits code by whole files, so everything exported from the main entry is downloaded on every page. A part that is big, or that only one page uses, needs its own entry: a file in `src` and a path in `tsconfig.base.json`.

Texts come from the translations of the app, and styles use its `variables.scss`.

```bash
pnpm nx test personal-website-components
```
