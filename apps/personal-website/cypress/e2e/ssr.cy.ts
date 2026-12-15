const pages = [
  { path: '/', heading: 'Cześć!', title: 'Piotr Sawicki – programista Angular' },
  { path: '/model-3d', heading: 'Wizualizacja 3D', title: 'Wizualizacja 3D w Three.js | Piotr Sawicki' },
  { path: '/diagram', heading: 'Kreator Diagramów', title: 'Kreator diagramów w ngDiagram | Piotr Sawicki' },
  { path: '/form', heading: 'Demo formularza', title: 'Dynamiczny formularz w Angularze | Piotr Sawicki' },
  { path: '/grid', heading: 'Zaawansowana Tabela', title: 'Tabela danych w AG Grid | Piotr Sawicki' },
  { path: '/list', heading: 'Nieskończona wirtualna lista', title: 'Wirtualna lista w Angularze | Piotr Sawicki' },
];

/** The page as a search engine or a browser without JavaScript gets it. */
const requestPage = (path: string) =>
  cy.request<string>({ url: path, failOnStatusCode: false }).then(({ body, status }) => ({
    page: new DOMParser().parseFromString(body, 'text/html'),
    body,
    status,
  }));

const metaContent = (page: Document, selector: string) =>
  page.querySelector(`meta[${selector}]`)?.getAttribute('content');

describe('Server rendering', () => {
  for (const { path, heading, title } of pages) {
    it(`should send ${path} with its content and description already in the HTML`, () => {
      requestPage(path).then(({ page, status }) => {
        expect(status).to.equal(200);
        expect(page.documentElement.lang).to.equal('pl');
        expect(page.querySelector('main h1')?.textContent).to.equal(heading);

        const url = `https://www.psawicki.dev${path}`;
        expect(page.title).to.equal(title);
        expect(page.querySelector('link[rel="canonical"]')?.getAttribute('href')).to.equal(url);
        expect(metaContent(page, 'property="og:url"')).to.equal(url);
        expect(metaContent(page, 'property="og:title"')).to.equal(title);
        expect(metaContent(page, 'name="description"')).to.have.length.within(50, 160);
      });
    });
  }

  it('should send the metadata at the beginning, where link previews look for it', () => {
    requestPage('/').then(({ body }) => {
      expect(body.indexOf('og:description')).to.be.within(0, 5000);
    });
  });

  it('should have a picture for link previews', () => {
    requestPage('/').then(({ page }) => {
      const picture = metaContent(page, 'property="og:image"') ?? '';

      expect(picture).to.match(/^https:\/\/www\.psawicki\.dev\//);
      cy.request(new URL(picture).pathname).its('headers.content-type').should('equal', 'image/jpeg');
    });
  });

  it('should answer an unknown address with the "not found" page', () => {
    requestPage('/no/such-page').then(({ page, status }) => {
      expect(status).to.equal(404);
      expect(page.title).to.equal('Nie znaleziono strony | Piotr Sawicki');
      expect(page.querySelector('main h1')?.textContent).to.equal('Nie znaleziono strony');
    });
  });

  it('should not let browsers remember that a file is missing, because it can come back', () => {
    cy.request({ url: '/chunk-AAAAAAAA.js', failOnStatusCode: false }).then(({ headers, status }) => {
      expect(status).to.equal(404);
      expect(headers['cache-control']).to.equal('no-store');
      expect(headers['content-type']).not.to.contain('html');
    });
  });
});
