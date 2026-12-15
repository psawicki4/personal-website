import { RenderMode, ServerRoute } from '@angular/ssr';
import { pages } from './app.routes';

export const serverRoutes: ServerRoute[] = [
  ...pages.map(({ path }): ServerRoute => ({ path, renderMode: RenderMode.Prerender })),
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
