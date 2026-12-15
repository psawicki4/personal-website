import { visitPage } from '../support/page';

const nodes = () => cy.get('ng-diagram [data-node-id]');
const inDiagram = (text: string) => cy.get('ng-diagram').contains(text);
const connection = (label: string) => cy.contains('ng-diagram [data-edge-id]', label);
const port = (nodeId: string, side: string) => cy.get(`[data-node-id="${nodeId}"] [data-port-id="port-${side}"]`);
const paletteItem = (name: string) => cy.contains('psa-diagram-palette [role=button]', name);
const field = (label: string) => cy.contains('mat-form-field', label);
const save = () => cy.contains('button', 'Aktualizuj').click();

const box = (element: JQuery) => element.get(0).getBoundingClientRect();
const middle = (element: JQuery) => {
  const { x, y, width, height } = box(element);
  return { x: x + width / 2, y: y + height / 2 };
};

/** Opens the page and waits until the sample diagram is drawn and fitted into its area. */
const openDiagram = () => {
  visitPage('/diagram');
  nodes()
    .should('have.length', 8)
    .should((elements) => {
      const canvas = box(Cypress.$('ng-diagram'));
      for (const element of elements.toArray()) {
        const { left, right, top, bottom } = element.getBoundingClientRect();
        expect(left, 'left side').to.be.greaterThan(canvas.left);
        expect(right, 'right side').to.be.lessThan(canvas.right);
        expect(top, 'top').to.be.greaterThan(canvas.top);
        expect(bottom, 'bottom').to.be.lessThan(canvas.bottom);
      }
    });
};

describe('Diagram builder', () => {
  for (const width of [1024, 1366, 1600]) {
    it(`should show the whole sample diagram in a ${width}px wide window`, () => {
      cy.viewport(width, 768);
      openDiagram();

      cy.contains('Zaznacz element na diagramie').should('be.visible');
    });
  }

  it('should follow the language of the page, except for what the visitor has typed', () => {
    openDiagram();
    inDiagram('Weryfikacja Formalna').click();
    field('Etykieta').find('input').should('have.value', 'Weryfikacja Formalna');
    field('Etykieta').find('input').type('{selectall}Moja nazwa');
    save();
    inDiagram('Moja nazwa').should('be.visible');

    cy.contains('button', 'EN').click();

    inDiagram('Is it justified?').should('be.visible');
    inDiagram('Submitted').should('be.visible');
    inDiagram('Moja nazwa').should('be.visible');
    paletteItem('Process').should('be.visible');
  });

  it('should move the selected element away from the panel with its properties', () => {
    openDiagram();
    cy.get('[data-node-id=final-decision] .circle').click();
    field('Etykieta').find('input').should('have.value', 'Decyzja Końcowa');

    cy.get('psa-diagram-properties lib-card').should((panel) => {
      expect(box(Cypress.$('[data-node-id=final-decision]')).right).to.be.lessThan(box(panel).left);
    });
  });

  it('should change the look of a connection', () => {
    openDiagram();
    inDiagram('Sprawdzono').click();
    field('Styl linii').find('mat-select').click();
    cy.contains('mat-option', 'Kropkowana').click();
    save();

    connection('Sprawdzono').find('path').first().should('have.attr', 'stroke-dasharray', '2 5');
  });

  it('should connect the chosen sides of elements', () => {
    openDiagram();

    port('verification', 'left').then((target) => {
      const { x: clientX, y: clientY } = middle(target);
      const pointer = { eventConstructor: 'PointerEvent', pointerId: 1, button: 0, force: true };
      port('is-valid', 'bottom').trigger('pointerdown', pointer);
      cy.document().trigger('pointermove', { ...pointer, clientX, clientY });
      cy.document().trigger('pointerup', { ...pointer, clientX, clientY });
    });

    cy.get('ng-diagram [data-edge-id] path.ng-diagram-edge__path').should((paths) => {
      expect(paths).to.have.length(7);
      const path = paths.get(6) as unknown as SVGPathElement;
      const start = path.getPointAtLength(0).matrixTransform(path.getScreenCTM() ?? undefined);
      const { x, y } = middle(Cypress.$('[data-node-id=is-valid] [data-port-id=port-bottom]'));
      expect(start.x).to.be.closeTo(x, 5);
      expect(start.y).to.be.closeTo(y, 5);
    });
  });

  it('should add an element from the palette with a click or a key and show its properties', () => {
    openDiagram();
    paletteItem('Decyzja').click();
    nodes().should('have.length', 9);
    field('Etykieta').find('input').should('have.value', 'Decyzja');

    paletteItem('Proces').focus();
    cy.press(Cypress.Keyboard.Keys.ENTER);
    nodes().should('have.length', 10);
    field('Etykieta').find('input').should('have.value', 'Proces');
  });

  it('should add an element from the palette with a tap', () => {
    openDiagram();
    paletteItem('Notatka').then((item) => {
      const { x: clientX, y: clientY } = middle(item);
      const touch = { changedTouches: [{ clientX, clientY }] };
      cy.wrap(item.find('.item')).trigger('touchstart', touch);
      cy.wrap(item.find('.item')).trigger('touchend', touch);
    });

    nodes().should('have.length', 9);
  });

  it('should put an element dragged from the palette where it is dropped', () => {
    openDiagram();
    const dataTransfer = new DataTransfer();
    paletteItem('Grupa').find('.item').trigger('dragstart', { dataTransfer });
    cy.get('ng-diagram').then((canvas) => {
      const { left, bottom } = box(canvas);
      const drop = { x: left + 40, y: bottom - 140 };
      cy.wrap(canvas).trigger('drop', { dataTransfer, clientX: drop.x, clientY: drop.y });

      nodes()
        .should('have.length', 9)
        .should((elements) => {
          const added = elements.last();
          expect(added.text()).to.contain('Grupa');
          expect(box(added).left).to.be.closeTo(drop.x, 2);
          expect(box(added).top).to.be.closeTo(drop.y, 2);
        });
    });
  });

  it('should ask to rotate a phone held upright', () => {
    cy.viewport(390, 844);
    visitPage('/diagram');

    cy.contains('Przełącz na tryb poziomy').should('be.visible');
    cy.get('ng-diagram').should('not.exist');
  });
});
