import { removeFile, visitPage } from '../support/page';

const rows = () => cy.get('[role=row][row-index]');
const cell = (country: string, column: string) => cy.contains('[role=row]', country).find(`[col-id=${column}]`);
const header = (column: string) => cy.get(`.ag-header-cell[col-id=${column}]`);

describe('Countries table', () => {
  it('should show names and numbers in the language of the page', () => {
    visitPage('/grid');
    header('population').should('contain', 'Populacja');
    cell('Poland', 'population').should('have.text', '37\u00a0950\u00a0802');
    cell('Bouvet Island', 'population').should('have.text', '0');
    cell('Bouvet Island', 'capital').should('have.text', '–');

    cy.contains('button', 'EN').click();

    header('population').should('contain', 'Population');
    cell('Poland', 'population').should('have.text', '37,950,802');
  });

  it('should remember its state until it is reset', () => {
    visitPage('/grid');
    rows().should('have.length', 10);
    header('name').find('.ag-header-cell-filter-button').click();
    cy.get('.ag-filter input[type=text]').first().type('pol');
    rows().should('have.length', 1);

    cy.reload();
    rows().should('have.length', 1).and('contain', 'Poland');

    cy.contains('button', 'EN').click();
    header('name').should('contain', 'Name');
    rows().should('have.length', 1);

    cy.contains('button', 'Reset state').click();
    rows().should('have.length', 10);
  });

  it('should export countries to a CSV file', () => {
    visitPage('/grid');
    cy.contains('button', 'Eksport do pliku CSV').click();

    cy.readFile(`${Cypress.config('downloadsFolder')}/countries.csv`)
      .should('contain', '"Nazwa","Stolica","Region"')
      .and('contain', '"Poland","Warsaw","Europe","37950802","312679","Polish","true"');
  });

  it('should let the visitor try again when countries fail to load', () => {
    cy.intercept({ url: 'https://countries.dev/**', times: 1 }, { statusCode: 503 });
    visitPage('/grid');
    cy.contains('[role=alert]', 'Nie udało się pobrać listy krajów').should('be.visible');

    cy.contains('button', 'Spróbuj ponownie').click();

    rows().should('contain', 'Poland');
  });

  it('should let the visitor try again when the table itself fails to load', () => {
    visitPage('/');
    removeFile('ag-root-wrapper');
    cy.contains('a:visible', 'Zaawansowana Tabela').click();
    cy.contains('[role=alert]', 'Nie udało się załadować tej części strony').should('be.visible');

    cy.contains('button', 'Spróbuj ponownie').click();

    rows().should('contain', 'Poland');
  });

  it('should ask to rotate a phone, but not a monitor', () => {
    cy.viewport(390, 844);
    visitPage('/grid');
    cy.contains('Przełącz na tryb poziomy').should('be.visible');
    cy.get('ag-grid-angular').should('not.exist');

    cy.viewport(1080, 1920);
    cy.contains('Przełącz na tryb poziomy').should('not.be.visible');
    rows().should('contain', 'Poland');
  });
});
