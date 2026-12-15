# utils

Helpers without a user interface, shared by the app and `personal-website-components`.

| Export                                         | What it does                                                                                     |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `LangService`                                  | language of the page: finds the preferred one, remembers the choice, sets `lang` of the document |
| `mediaQuery()`                                 | signal that tells whether a media query matches, safe for hydration                              |
| `storage`                                      | `localStorage` that never throws, also when the browser blocks it                                |
| `reloadPage()`                                 | loads the page again when a part of it is no longer on the server                                |
| `provideTranslocoTesting()` in `utils/testing` | real Transloco for unit tests, with the given translations                                       |

```bash
pnpm nx test utils
```
