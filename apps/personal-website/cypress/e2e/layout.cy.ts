import { pages, visitPage } from '../support/page';

// 320 px is also what remains of a laptop screen when somebody enlarges the page 4 times
const widths = [320, 375, 768, 1024, 1280, 1600];

const hidesOverflow = (element: Element) => getComputedStyle(element).overflowX !== 'visible';

/** Elements that stick out of the screen. Content of a box with its own scroll, like the table, doesn't count. */
function findCutOff(main: HTMLElement) {
  const boxes = Array.from(main.querySelectorAll('*')).filter(hidesOverflow);

  return Array.from(main.querySelectorAll('*'))
    .filter((element) => {
      const { left, right, width } = element.getBoundingClientRect();
      const sticksOut = width > 0 && (left < -1 || right > main.ownerDocument.documentElement.clientWidth + 1);
      return sticksOut && !boxes.some((box) => box !== element && box.contains(element));
    })
    .map((element) => `${element.tagName.toLowerCase()}.${element.className}`);
}

/** Starts with the narrowest screen, the page has to adapt to every next one without a reload. */
function checkEveryWidth() {
  for (const width of widths) {
    cy.viewport(width, 900);
    cy.get('main').should(([main]) => {
      expect(main && findCutOff(main), `cut off at ${width} px`).to.deep.equal([]);
    });
  }
}

describe('Layout', () => {
  beforeEach(() => cy.viewport(320, 900));

  for (const { path } of pages) {
    it(`should fit ${path} on screens of every width`, () => {
      visitPage(path);
      checkEveryWidth();
    });
  }

  it('should leave enough space for the name of a booked room', () => {
    cy.viewport(1100, 900);
    visitPage('/list');
    cy.contains('[role=option]', 'Pokój numer 1').click();
    cy.contains('button', 'Rezerwuj').click();

    cy.contains('[role=option]', 'rezerwacja').contains('span', 'Pokój numer 1').as('name');
    cy.get('@name').invoke('height').should('equal', 24);
  });

  it('should fit the contact details', () => {
    visitPage('/no/such-page');
    cy.contains('button', 'Kontakt').click();

    cy.get('a[href^="mailto:"]').should(([address]) => {
      expect(address?.scrollWidth).to.equal(address?.clientWidth);
    });
  });

  it('should fit the whole form', () => {
    visitPage('/form');
    cy.contains('mat-radio-button', 'kot').click();
    checkEveryWidth();
  });
});
