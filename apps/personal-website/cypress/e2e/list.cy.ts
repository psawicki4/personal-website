import { visitPage } from '../support/page';

const room = (id: number) => cy.contains('[role=option]', new RegExp(`Pokój numer ${id}(?!\\d)`));
const list = () => cy.get('[role=listbox]');
const section = (heading: string) => cy.contains('section', heading);

/** The item that a screen reader announces. It has to be on the screen, also after a long jump. */
const activeRoom = (id: number) =>
  list().should(($list) => {
    const active = $list.find(`#${$list.attr('aria-activedescendant')}`)[0];
    expect(active?.innerText).to.match(new RegExp(`Pokój numer ${id}(?!\\d)`));

    const itemBox = active?.getBoundingClientRect();
    const listBox = $list[0]?.getBoundingClientRect();
    expect(itemBox?.top).to.be.at.least(Math.floor(listBox?.top ?? NaN));
    expect(itemBox?.bottom).to.be.at.most(Math.ceil(listBox?.bottom ?? NaN));
  });

describe('Virtual list', () => {
  beforeEach(() => visitPage('/list'));

  it('should render only the visible rooms and load more while scrolling', () => {
    room(1).should('be.visible').and('have.attr', 'aria-setsize', '9999');
    cy.get('[role=option]').should('have.length.lessThan', 20);
    // 50 rooms, 80 px each
    list().invoke('prop', 'scrollHeight').should('equal', 4000);

    list().scrollTo('bottom', { duration: 300 });
    list().invoke('prop', 'scrollHeight').should('equal', 8000);

    list().scrollTo('bottom', { duration: 300 });
    list().invoke('prop', 'scrollHeight').should('equal', 12_000);
    cy.get('[role=option]').should('have.length.lessThan', 20);
  });

  it('should work with a keyboard, also after its items leave the document', () => {
    list().focus();
    activeRoom(1);

    cy.press(Cypress.Keyboard.Keys.DOWN);
    cy.press(Cypress.Keyboard.Keys.DOWN);
    activeRoom(3);

    cy.press(Cypress.Keyboard.Keys.END);
    activeRoom(50);
    cy.press(Cypress.Keyboard.Keys.PAGEUP);
    activeRoom(44);
    room(3).should('not.exist');

    cy.press(Cypress.Keyboard.Keys.SPACE);
    section('Wybrany pokój').should('contain', 'Pokój nr 44');

    cy.press(Cypress.Keyboard.Keys.HOME);
    activeRoom(1);
    cy.press(Cypress.Keyboard.Keys.ENTER);
    section('Wybrany pokój').should('contain', 'Pokój nr 1');
  });

  it('should book a room and cancel the reservation', () => {
    room(3).click();
    section('Wybrany pokój').contains('button', 'Rezerwuj').click();

    room(3).should('contain', 'rezerwacja');
    section('Wybrany pokój').should('not.contain', 'Pokój nr 3');
    section('Twoje rezerwacje').should('contain', 'Pokój nr 3');

    cy.get('button[aria-label="Usuń rezerwację: Pokój nr 3"]').click();

    room(3).should('not.contain', 'rezerwacja');
    section('Twoje rezerwacje').should('not.contain', 'Pokój nr 3');
  });

  it('should clear the selection and return to the list when the details are closed', () => {
    room(2).click();
    room(2).should('have.attr', 'aria-selected', 'true');

    section('Wybrany pokój').contains('button', 'Anuluj').click();

    section('Wybrany pokój').should('not.contain', 'Pokój nr 2');
    room(2).should('have.attr', 'aria-selected', 'false').and('not.contain', 'rezerwacja');
    list().should('be.focused');
  });
});
