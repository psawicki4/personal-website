import { visitPage } from '../support/page';

describe('3D viewer', () => {
  it('should show a model with credits and switch to another one', () => {
    visitPage('/model-3d');
    cy.get('main canvas').should('be.visible');
    cy.get('main').should('contain', 'Stylized WW1 Plane');

    cy.contains('button', 'Żółw').click();

    cy.get('main').should('contain', 'Sea Turtle Lowpoly Animated').and('not.contain', 'Stylized WW1 Plane');
    cy.get('mat-spinner').should('not.exist');
    cy.get('[role=alert]').should('not.exist');
  });

  it('should draw a model with and without its glow', () => {
    visitPage('/model-3d');
    cy.contains('button', 'Sci-fi').click();
    cy.get('main').should('contain', 'The Rocket');
    cy.get('mat-spinner').should('not.exist');

    cy.contains('mat-slide-toggle', 'Poświata').find('button').click();

    cy.contains('mat-slide-toggle', 'Poświata').find('button').should('have.attr', 'aria-checked', 'false');
  });

  it('should let the visitor try again when a model fails to load', () => {
    cy.intercept({ url: '**/stylized_ww1_plane.glb', times: 1 }, { statusCode: 503 });
    visitPage('/model-3d');
    cy.contains('[role=alert]', 'Nie udało się załadować modelu').should('be.visible');

    cy.contains('button', 'Spróbuj ponownie').click();

    cy.get('[role=alert]').should('not.exist');
    cy.get('mat-spinner').should('not.exist');
  });
});
