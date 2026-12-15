import { checkAccessibility } from '../support/accessibility';
import { pages, visitPage } from '../support/page';

const button = (name: string) => cy.contains('button', name);
const field = (label: string) => cy.contains('mat-form-field', label);

describe('Accessibility', () => {
  for (const { path, lastContent } of pages) {
    for (const lang of ['pl', 'en'] as const) {
      it(`should have no known problems on ${path} in ${lang}`, () => {
        visitPage(path, lang);
        cy.get(lastContent).should('be.visible');
        cy.get('mat-spinner').should('not.exist');

        checkAccessibility();
      });
    }

    it(`should have no known problems on ${path} on a phone`, () => {
      cy.viewport(390, 844);
      visitPage(path);
      cy.get('main h1').should('be.visible');

      checkAccessibility();
    });
  }

  it('should clearly show which button has the focus', () => {
    visitPage('/no/such-page');
    const ring = (name: string) =>
      button(name)
        .find('.mat-focus-indicator')
        .then(([element]) => element && getComputedStyle(element, '::before'));

    ring('Kontakt').its('content').should('equal', 'none');
    cy.press(Cypress.Keyboard.Keys.TAB);
    cy.press(Cypress.Keyboard.Keys.TAB);

    button('Kontakt').should('be.focused');
    ring('Kontakt').should('include', { content: '""', display: 'block', borderTopColor: 'rgb(224, 227, 226)' });
  });

  it('should have no known problems in the menu on a phone', () => {
    cy.viewport(390, 844);
    visitPage('/');
    cy.get('button[aria-label="Otwórz menu"]').click();
    cy.contains('a:visible', 'Wirtualna Lista').should('be.visible');

    checkAccessibility();
  });

  it('should have no known problems in a dialog', () => {
    visitPage('/');
    button('Kontakt').click();
    cy.get('[role=dialog]').should('be.visible');

    checkAccessibility();
  });

  it('should have no known problems in the form with errors and suggestions', () => {
    visitPage('/form');
    cy.contains('mat-radio-button', 'kot').click();
    cy.contains('mat-checkbox', 'Rasowy').find('input').click();
    cy.contains('label', 'Ulubione zabawki').click();
    field('Ulubione zabawki').find('input').type('Wędka{enter}');
    button('Sprawdź').click();
    field('Imię').should('contain', 'Pole wymagane');
    checkAccessibility();

    cy.contains('label', 'Rasa').click();
    cy.contains('mat-option', 'Kot Norweski Leśny').should('be.visible');
    checkAccessibility();
  });

  it('should have no known problems in the properties of diagram elements', () => {
    visitPage('/diagram');
    cy.get('ng-diagram').contains('Weryfikacja Formalna').click();
    field('Kolor').find('input').click();
    cy.get('.color-picker').should('be.visible');
    checkAccessibility();

    cy.get('ng-diagram').contains('Sprawdzono').click();
    field('Styl linii').find('mat-select').click();
    cy.contains('mat-option', 'Kropkowana').should('be.visible');
    checkAccessibility();
  });

  it('should have no known problems in a filter of the table', () => {
    visitPage('/grid');
    cy.get('[col-id=name] .ag-header-cell-filter-button').click();
    cy.get('.ag-filter input[type=text]').should('be.visible');

    checkAccessibility();
  });

  it('should have no known problems in the details of a room and reservations', () => {
    visitPage('/list');
    cy.contains('[role=option]', 'Pokój numer 1').click();
    button('Rezerwuj').click();
    cy.contains('[role=option]', 'Pokój numer 2').click();
    button('Rezerwuj').should('be.visible');

    checkAccessibility();
  });

  it('should have no known problems in a message about an error', () => {
    cy.intercept('https://countries.dev/**', { statusCode: 503 });
    visitPage('/grid');
    cy.get('[role=alert]').should('be.visible');

    checkAccessibility();
  });
});
