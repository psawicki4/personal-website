import { visitPage } from '../support/page';

const field = (label: string) => cy.contains('mat-form-field', label);
const input = (label: string) => field(label).find('input, textarea');
const fill = (label: string, text: string) => {
  cy.contains('label', label).click();
  input(label).type(text);
};
const slider = (label: string) => cy.contains('div', label).find('input[type=range]');
const button = (name: string) => cy.contains('button', name);
const choose = (petType: string) => cy.contains('mat-radio-button', petType).click();
const model = () => cy.get('pre').invoke('text').then(JSON.parse);

describe('Dynamic form', () => {
  beforeEach(() => visitPage('/form'));

  it('should accept a complete form', () => {
    choose('kot');
    fill('Imię', 'Mruczek');
    fill('Data urodzin', '2020-01-01');
    fill('Opis', 'To bardzo grzeczny kot.');
    cy.contains('mat-checkbox', 'Rasowy').find('input').click();
    fill('Rasa', 'sfi');
    cy.contains('mat-option', 'Kot Sfinks').click();
    fill('Ulubione zabawki', 'Wędka{enter}Kłębek{enter}');
    cy.get('button[aria-label="Usuń zabawkę: Wędka"]').click();
    slider('Piękno').focus();
    cy.press(Cypress.Keyboard.Keys.RIGHT);
    slider('Złośliwość').focus();
    cy.press(Cypress.Keyboard.Keys.END);

    button('Sprawdź').click();

    cy.contains('mat-snack-bar-container', 'Gotowe, Mruczek chce się pobawić!').should('be.visible');
    model()
      .its('cat')
      .should('deep.include', {
        name: 'Mruczek',
        description: 'To bardzo grzeczny kot.',
        purebred: true,
        breed: 'sphynx',
        toys: ['Kłębek'],
        beauty: 6,
        malice: 10,
      });
  });

  it('should lead to the first wrong field, also after Enter', () => {
    choose('kot');
    input('Opis').focus();
    button('Sprawdź').click();

    cy.contains('mat-snack-bar-container', 'Formularz zawiera błędy').should('be.visible');
    field('Imię').should('contain', 'Pole wymagane');
    field('Wiek').should('contain', 'Pole wymagane');
    input('Imię').should('be.focused').type('Mruczek{enter}');

    input('Wiek').should('be.focused');
  });

  it('should compare the age with the birthday', () => {
    choose('kot');
    fill('Data urodzin', '2020-01-01');
    input('Wiek').invoke('val').then(Number).should('be.at.least', 6);

    input('Wiek').clear();
    input('Wiek').type('-1e5');
    // Only digits are accepted
    input('Wiek').should('have.value', '15');

    field('Data urodzin').should('contain', 'Data urodzin nie zgadza się z podanym wiekiem');
  });

  it('should have a calendar in the language of the page', () => {
    choose('kot');
    cy.get('button[aria-label="Otwórz kalendarz"]').click();
    cy.get('button[aria-label="Poprzednie 24 lata"]').click();
    cy.contains('.mat-calendar-body-cell', '2000').click();
    cy.contains('.mat-calendar-body-cell', 'LUT').click();
    cy.get('.mat-calendar-body-cell[aria-label="29 lut 2000"]').click();

    input('Data urodzin').should('have.value', '2000-02-29');

    button('EN').click();
    cy.get('button[aria-label="Open calendar"]').should('be.visible');
  });

  it('should keep the chosen breed when the language changes', () => {
    choose('kot');
    cy.contains('mat-checkbox', 'Rasowy').find('input').click();
    input('Rasa').click();
    cy.contains('mat-option', 'Kot Norweski Leśny').click();

    button('EN').click();

    input('Breed').should('have.value', 'Norwegian Forest Cat');
  });

  it('should talk the visitor out of a dog', () => {
    choose('pies');
    cy.contains('mat-dialog-container', 'Lepiej wybierz kota').should('be.visible');

    button('No dobrze...').click();

    cy.get('mat-dialog-container').should('not.exist');
    cy.contains('mat-radio-button', 'kot').find('input').should('be.checked');
    input('Imię').should('be.visible');
  });

  it('should start from the beginning after a reset', () => {
    choose('kot');
    fill('Imię', 'Mruczek');

    button('Resetuj').click();

    cy.get('mat-form-field').should('not.exist');
    model().should('deep.include', { petType: '' });
  });
});
