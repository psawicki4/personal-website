import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { extname, join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine({
  trustProxyHeaders: ['x-forwarded-host', 'x-forwarded-proto'],
});

app.use(
  express.static(browserDistFolder, {
    index: false,
    redirect: false,
    setHeaders: (res, path) => {
      // A hash in the name means that the content never changes, other files are checked on every visit
      if (/-[\w-]{8}\.\w+$/.test(path)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
    },
  })
);

/**
 * A missing file gets a short answer that nobody keeps. Vercel adds the long cache to every script, also to one that
 * isn't there, and a browser would remember it for a year, even if a later deployment brings the file back.
 */
app.use((req, res, next) => {
  if (extname(req.path)) {
    res.set('Cache-Control', 'no-store').sendStatus(404);
  } else {
    next();
  }
});

/** Everything that is not a file is rendered by Angular. */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

/** Started directly, for example with `pnpm run server`. On Vercel only the handler below is used. */
if (isMainModule(import.meta.url)) {
  const port = process.env['PORT'] ?? '4200';
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/** Used by the Angular CLI during the build and by the Vercel function in `api/index.js`. */
export const reqHandler = createNodeRequestHandler(app);
