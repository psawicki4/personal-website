# utils

Code without a user interface, for the app and `personal-website-components`.

| Export                                         | What it does                                                                                     |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `LangService`                                  | language of the page: finds the preferred one, remembers the choice, sets `lang` of the document |
| `PageMetadata`                                 | title and description of the page for the browser, search engines and link previews              |
| `mediaQuery()`                                 | signal that tells whether a media query matches, safe for hydration                              |
| `storage`                                      | `localStorage` that never throws, also when the browser blocks it                                |
| `openFromServer()`                             | opens a page from the server when its code doesn't load, for example after a deployment          |
| `reloadPage()`                                 | loads the page again when a part of it is no longer on the server                                |
| `provideTranslocoTesting()` in `utils/testing` | real Transloco for unit tests, with the given translations                                       |

```bash
pnpm nx test utils
```
