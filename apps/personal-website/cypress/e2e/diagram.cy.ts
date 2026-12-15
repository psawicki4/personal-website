import { visitPage } from '../support/page';

const node = (label: string) => cy.get('ng-diagram').contains(label);

describe('Diagram builder', () => {
  it('should show a sample diagram, a palette and the properties panel', () => {
    visitPage('/diagram');

    for (const label of ['Weryfikacja Formalna', 'Czy zasadna?', 'Decyzja Końcowa']) {
      node(label).should('be.visible');
    }
    cy.contains('Wejście/wyjście').should('be.visible');
    cy.contains('Zaznacz element na diagramie').should('be.visible');
  });

  it('should edit the selected node', () => {
    visitPage('/diagram');

    node('Weryfikacja Formalna').click();
    cy.contains('mat-form-field', 'Etykieta').find('input').should('have.value', 'Weryfikacja Formalna');

    cy.contains('mat-form-field', 'Etykieta').find('input').type('{selectall}Nowa etykieta');
    cy.contains('button', 'Aktualizuj').click();

    node('Nowa etykieta').should('be.visible');
  });

  it('should ask to rotate a phone held upright', () => {
    cy.viewport(390, 844);
    visitPage('/diagram');

    cy.contains('Przełącz na tryb poziomy').should('be.visible');
    cy.get('ng-diagram').should('not.exist');
  });
});
