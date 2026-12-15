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
