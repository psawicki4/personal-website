const pages = [
  { path: '/', heading: 'Cześć!' },
  { path: '/model-3d', heading: 'Wizualizacja 3D' },
  { path: '/diagram', heading: 'Kreator Diagramów' },
  { path: '/form', heading: 'Demo formularza' },
  { path: '/grid', heading: 'Zaawansowana Tabela' },
  { path: '/list', heading: 'Nieskończona wirtualna lista' },
];

/** The page as a search engine or a browser without JavaScript gets it. */
const requestPage = (path: string) =>
  cy.request<string>(path).then(({ body }) => new DOMParser().parseFromString(body, 'text/html'));

describe('Server rendering', () => {
  for (const { path, heading } of pages) {
    it(`should send ${path} with its content already in the HTML`, () => {
      requestPage(path).then((page) => {
        expect(page.documentElement.lang).to.equal('pl');
        expect(page.querySelector('main h1')?.textContent).to.equal(heading);
      });
    });
  }
});
