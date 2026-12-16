/** Every page with the part of it that appears last, when everything that loads later is already there. */
export const pages = [
  { path: '/', lastContent: 'main canvas' },
  { path: '/model-3d', lastContent: 'main canvas' },
  { path: '/diagram', lastContent: 'ng-diagram [data-node-id]' },
  { path: '/form', lastContent: 'mat-radio-button' },
  { path: '/grid', lastContent: '[role=row][row-index]' },
  { path: '/list', lastContent: '[role=option]' },
  { path: '/no/such-page', lastContent: 'main a' },
];

/** Opens a page in the given language, as if the user had chosen it during an earlier visit. */
export function visitPage(path: string, lang: 'pl' | 'en' = 'pl') {
  cy.visit(path, {
    // The "not found" page has status 404
    failOnStatusCode: false,
    onBeforeLoad: (win) => win.localStorage.setItem('langCode', lang),
  });
  waitForHydration();
}

/**
 * Answers the next request for a file with the given text as if the file wasn't on the server.
 * It happens to pages that stay open while a new version of the website is deployed.
 */
export function removeFile(content: string) {
  let removed = false;
  cy.intercept('**/chunk-*.js', (request) =>
    request.continue((response) => {
      if (!removed && String(response.body).includes(content)) {
        removed = true;
        response.send(404);
      }
    })
  );
  // Files from the cache of the browser would not be requested at all
  cy.wrap(Cypress.automation('remote:debugger:protocol', { command: 'Network.clearBrowserCache' }));
  // Angular reports the missing file, and every test fails after an unexpected error
  cy.window().then((win) => cy.stub(win.console, 'error').as('reportedError'));
}

/**
 * Angular can lose a click made in the middle of hydration, and Cypress is fast enough to hit this moment.
 * The `jsaction` attributes disappear once the server-rendered elements are interactive.
 */
export function waitForHydration() {
  cy.get('[jsaction]').should('not.exist');
}
