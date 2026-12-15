import axe from 'axe-core';

type WindowWithAxe = Cypress.AUTWindow & { axe: typeof axe };

/** Checks the page as it looks now with all rules of axe, also those that are only good practices. */
export function checkAccessibility() {
  // Elements that are still fading in have other colors than in the end
  cy.document().should((document) => {
    const running = document
      .getAnimations()
      .filter(({ effect, playState }) => playState === 'running' && effect?.getComputedTiming().endTime !== Infinity);
    expect(running, 'running animations').to.have.length(0);
  });
  cy.window().then(async (win) => {
    win.eval(axe.source);
    const { violations } = await (win as WindowWithAxe).axe.run();

    const problems = violations.flatMap(({ help, id, nodes }) =>
      nodes.map(({ target }) => `${id} (${help}): ${target.join(' ')}`)
    );
    expect(problems, 'accessibility problems').to.deep.equal([]);
  });
}
