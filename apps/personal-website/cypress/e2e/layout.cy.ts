import { visitPage } from '../support/page';

const paths = ['/', '/model-3d', '/diagram', '/form', '/grid', '/list', '/no/such-page'];
const widths = [375, 768, 1024, 1280, 1600];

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
  beforeEach(() => cy.viewport(375, 900));

  for (const path of paths) {
    it(`should fit ${path} on screens of every width`, () => {
      visitPage(path);
      checkEveryWidth();
    });
  }

  it('should fit the whole form', () => {
    visitPage('/form');
    cy.contains('mat-radio-button', 'kot').click();
    checkEveryWidth();
  });
});
