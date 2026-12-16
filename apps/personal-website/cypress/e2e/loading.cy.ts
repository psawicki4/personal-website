import { pages, visitPage, waitForHydration } from '../support/page';

/** Big libraries with a piece of text that minification leaves in their code. */
const libraries = { 'three.js': 'THREE.WebGLRenderer', ngDiagram: '[ngDiagram]', 'AG Grid': 'ag-root-wrapper' };

const usedLibraries: Record<string, string[]> = {
  '/': ['three.js'],
  '/model-3d': ['three.js'],
  '/diagram': ['ngDiagram'],
  '/grid': ['AG Grid'],
};

describe('Loading', () => {
  for (const { path, lastContent } of pages) {
    it(`should load on ${path} only the big libraries that it uses`, () => {
      visitPage(path);
      cy.get(lastContent).should('be.visible');

      cy.window().then(async (win) => {
        const urls = win.performance.getEntriesByType('resource').map(({ name }) => name);
        const scripts = urls.filter((url) => url.startsWith(win.location.origin) && url.endsWith('.js'));
        const code = await Promise.all(scripts.map(async (url) => (await win.fetch(url)).text()));
        const loaded = Object.entries(libraries)
          .filter(([, text]) => code.some((script) => script.includes(text)))
          .map(([name]) => name);

        expect(loaded).to.deep.equal(usedLibraries[path] ?? []);
      });
    });
  }

  for (const { path } of pages) {
    it(`should remember a click made before the scripts of ${path} start`, () => {
      cy.visit(path, {
        failOnStatusCode: false,
        onBeforeLoad: ({ document }) => {
          const click = () => Cypress.$('button:contains("Kontakt")', document).get(0).click();
          // The first change means that the whole HTML is there, and the scripts run after it
          document.addEventListener('readystatechange', click, { once: true });
        },
      });

      cy.get('[role=dialog]').should('be.visible');
    });
  }

  it('should start the header and the menu also in a browser that is never idle', () => {
    cy.visit('/', {
      onBeforeLoad: (win) => {
        // A weak device has no idle moments while it draws a 3D model, so only a time limit helps
        win.requestIdleCallback = (callback, options) =>
          options?.timeout ? win.setTimeout(callback, options.timeout) : 0;
      },
    });

    waitForHydration();
  });
});
