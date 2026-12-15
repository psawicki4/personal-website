// Every test also fails when the app logs an error, for example a hydration mismatch.
let consoleErrors: string[] = [];

Cypress.on('window:before:load', (win) => {
  const logError = win.console.error.bind(win.console);
  win.console.error = (...args: unknown[]) => {
    consoleErrors.push(args.map(String).join(' '));
    logError(...args);
  };
});

beforeEach(() => {
  consoleErrors = [];
  // The tests must not depend on a service that belongs to somebody else
  cy.intercept('https://countries.dev/**', { fixture: 'countries.json' });
});

afterEach(() => {
  expect(consoleErrors, 'errors in the browser console').to.deep.equal([]);
});
