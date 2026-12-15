import { removeFile, visitPage, waitForHydration } from '../support/page';

const pages = [
  { path: '/model-3d', link: 'Wizualizacja 3D', heading: 'Wizualizacja 3D' },
  { path: '/diagram', link: 'Kreator Diagramów', heading: 'Kreator Diagramów' },
  { path: '/form', link: 'Dynamiczny Formularz', heading: 'Demo formularza' },
  { path: '/grid', link: 'Zaawansowana Tabela', heading: 'Zaawansowana Tabela' },
  { path: '/list', link: 'Wirtualna Lista', heading: 'Nieskończona wirtualna lista' },
  { path: '/', link: 'Start', heading: 'Cześć!' },
];

describe('Navigation', () => {
  it('should open every page from the menu', () => {
    visitPage('/');

    for (const { path, link, heading } of pages) {
      cy.contains('a:visible', link).click();
      cy.location('pathname').should('eq', path);
      cy.get('main h1').first().should('have.text', heading);
    }
  });

  it('should open the menu in a drawer on a phone and close it after navigation', () => {
    cy.viewport(390, 844);
    visitPage('/');

    cy.contains('a', 'Wirtualna Lista').should('not.be.visible');
    cy.get('button[aria-label="Otwórz menu"]').click();
    cy.contains('a:visible', 'Wirtualna Lista').click();

    cy.location('pathname').should('eq', '/list');
    cy.contains('a', 'Wirtualna Lista').should('not.be.visible');
  });

  it('should close the menu on a phone also without opening a page', () => {
    cy.viewport(390, 844);
    visitPage('/');

    cy.get('button[aria-label="Otwórz menu"]').click();
    cy.contains('a', 'Start').should('be.focused');
    cy.get('button[aria-label="Zamknij menu"]').click();

    cy.contains('a', 'Start').should('not.be.visible');
    cy.get('button[aria-label="Otwórz menu"]').should('be.focused');
  });

  it('should let keyboard users skip the menu', () => {
    visitPage('/form');

    cy.press(Cypress.Keyboard.Keys.TAB);
    cy.focused().should('be.visible').and('have.text', 'Przejdź do treści');
    cy.press(Cypress.Keyboard.Keys.ENTER);

    cy.focused().should('match', 'main');
    cy.location('pathname').should('eq', '/form');
  });

  it('should lead from an unknown address to the home page', () => {
    visitPage('/no/such-page');

    cy.contains('main a', 'Strona główna').click();

    cy.location('pathname').should('eq', '/');
  });

  it('should open a page also when its files are gone after an update of the website', () => {
    visitPage('/');
    removeFile('psa-list-page');

    cy.contains('a:visible', 'Wirtualna Lista').click();

    cy.location('pathname').should('eq', '/list');
    cy.get('main h1').should('have.text', 'Nieskończona wirtualna lista');
    cy.get('@reportedError').should('have.been.called');
  });

  it('should show contact details in a dialog', () => {
    visitPage('/');

    cy.contains('button', 'Kontakt').click();
    cy.get('[role="dialog"]').should('be.visible').and('contain', 'LinkedIn').and('contain', 'GitHub');
    cy.contains('[role="dialog"] a', 'kontakt@')
      .should('have.attr', 'href')
      .and('match', /^mailto:kontakt@/);

    cy.contains('[role="dialog"] button', 'Zamknij').click();
    cy.get('[role="dialog"]').should('not.exist');
  });
});

describe('Language', () => {
  it('should switch the language and remember the choice', () => {
    visitPage('/');
    cy.get('main h1').should('have.text', 'Cześć!');
    cy.get('html').should('have.attr', 'lang', 'pl');

    cy.contains('button', 'EN').click();
    cy.get('main h1').should('have.text', 'Hi there!');
    cy.contains('a:visible', 'Virtual List').should('exist');
    cy.get('html').should('have.attr', 'lang', 'en');
    cy.title().should('eq', 'Piotr Sawicki – Angular developer');

    cy.reload();
    waitForHydration();
    cy.get('main h1').should('have.text', 'Hi there!');
    cy.contains('button', 'EN').should('have.attr', 'aria-pressed', 'true');

    cy.contains('button', 'PL').click();
    cy.get('main h1').should('have.text', 'Cześć!');
  });

  it('should greet a visitor whose language is not supported in English', () => {
    cy.visit('/', {
      onBeforeLoad: (win) => Object.defineProperty(win.navigator, 'languages', { value: ['de-DE', 'de'] }),
    });

    cy.get('main h1').should('have.text', 'Hi there!');
  });
});
