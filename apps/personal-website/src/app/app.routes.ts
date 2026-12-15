import { Routes } from '@angular/router';

/** The pages of the site: prerendered and listed in `public/sitemap.xml`. `title` is a key for `PageMetadata`. */
export const pages = [
  {
    path: '',
    title: 'home',
    loadComponent: () => import('./pages/home/home.component').then((mod) => mod.HomeComponent),
  },
  {
    path: 'model-3d',
    title: 'model-3d',
    loadComponent: () => import('./pages/model-3d/model-3d.component').then((mod) => mod.Model3DComponent),
  },
  {
    path: 'diagram',
    title: 'diagram',
    loadComponent: () => import('./pages/diagram/diagram.component').then((mod) => mod.DiagramComponent),
  },
  {
    path: 'form',
    title: 'form',
    loadComponent: () => import('./pages/form/form.component').then((mod) => mod.FormComponent),
  },
  {
    path: 'grid',
    title: 'grid',
    loadComponent: () => import('./pages/grid/grid.component').then((mod) => mod.GridComponent),
  },
  {
    path: 'list',
    title: 'list',
    loadComponent: () => import('./pages/list-page/list-page.component').then((mod) => mod.ListPageComponent),
  },
] satisfies Routes;

export const routes: Routes = [
  ...pages,
  {
    path: '**',
    title: 'not-found',
    loadComponent: () => import('./pages/not-found/not-found.component').then((mod) => mod.NotFoundComponent),
  },
];
