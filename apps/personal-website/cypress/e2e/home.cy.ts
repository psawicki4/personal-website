import { visitPage } from '../support/page';

describe('Home page', () => {
  beforeEach(() => visitPage('/'));

  it('should introduce the author and link to the source code', () => {
    cy.get('main').should('contain', 'Piotr Sawicki').and('contain', 'Angular 22');
    cy.get('main a[href="https://github.com/psawicki4/personal-website"]').should('be.visible');
  });

  it('should show a 3D scene with credits', () => {
    cy.get('main canvas:visible').should('have.length', 1);
    cy.contains('main a:visible', 'Koi Fish')
      .should('have.attr', 'href')
      .and('match', /^https:\/\/sketchfab\.com\/3d-models\/koi-fish-/);
    cy.get('main mat-spinner').should('not.exist');
    cy.get('main [role=alert]').should('not.exist');
  });
});
