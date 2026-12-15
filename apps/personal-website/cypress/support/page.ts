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
 * Angular replays clicks made before hydration, but not the simulated ones from Cypress.
 * It removes the `jsaction` attributes once the server-rendered elements are interactive.
 */
export function waitForHydration() {
  cy.get('[jsaction]').should('not.exist');
}
