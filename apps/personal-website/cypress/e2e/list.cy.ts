import { visitPage } from '../support/page';

const room = (id: number) => cy.contains('[role="option"]', new RegExp(`Pokój numer ${id}(?!\\d)`));
const scrollDown = () => cy.get('cdk-virtual-scroll-viewport').scrollTo('bottom', { duration: 300 });

describe('Virtual list', () => {
  beforeEach(() => visitPage('/list'));

  it('should render only the visible rooms and load more while scrolling', () => {
    room(1).should('be.visible');
    cy.get('[role="option"]').should('have.length.lessThan', 50);

    // 50 rooms are loaded at the start and every trip to the bottom adds another 50
    scrollDown();
    scrollDown();
    scrollDown();

    cy.get('[role="option"]').should('have.length.lessThan', 50).last().invoke('text').should('match', /1\d\d/);
  });

  it('should book a room and cancel the reservation', () => {
    room(3).click();
    cy.contains('lib-card lib-card', 'Pokój nr 3').contains('button', 'Rezerwuj').click();

    room(3).should('contain', 'rezerwacja');
    cy.contains('lib-card lib-card', 'Pokój nr 3').find('button[aria-label]').click();

    room(3).should('not.contain', 'rezerwacja');
    cy.contains('lib-card lib-card', 'Pokój nr 3').should('not.exist');
  });

  it('should close the details of a room without booking it', () => {
    room(2).click();
    cy.contains('lib-card lib-card', 'Pokój nr 2').contains('button', 'Anuluj').click();

    cy.contains('lib-card lib-card', 'Pokój nr 2').should('not.exist');
    room(2).should('not.contain', 'rezerwacja');
  });
});
