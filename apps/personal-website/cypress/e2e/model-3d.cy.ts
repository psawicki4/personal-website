import { visitPage } from '../support/page';

describe('3D viewer', () => {
  beforeEach(() => visitPage('/model-3d'));

  it('should show a model with credits and switch to another one', () => {
    cy.get('main canvas').should('be.visible');
    cy.get('main').should('contain', 'Stylized WW1 Plane');

    cy.contains('button', 'Żółw').click();

    cy.get('main').should('contain', 'Juvenile Green Sea Turtle').and('not.contain', 'Stylized WW1 Plane');
  });
});
