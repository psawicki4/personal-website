import { DOCUMENT, inject, Service } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { Subject, switchMap } from 'rxjs';

const SITE_URL = 'https://www.psawicki.dev';

interface PageTexts {
  title: string;
  description: string;
}

/**
 * Describes the open page for the browser, search engines and link previews, using the tags from `1index1.html`.
 * The `title` of a route is the key of its texts in the `META` section of the translations.
 */
@Service()
export class PageMetadata extends TitleStrategy {
  private readonly document = inject(DOCUMENT);
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);
  private readonly transloco = inject(TranslocoService);
  private readonly openedPage = new Subject<string>();

  constructor() {
    super();
    this.openedPage
      .pipe(
        // Emits again after every change of the language
        switchMap((page) => this.transloco.selectTranslateObject<PageTexts>(`META.${page}`)),
        takeUntilDestroyed()
      )
      .subscribe(({ title, description }) => {
        this.title.setTitle(title);
        this.meta.updateTag({ name: 'description', content: description });
        this.meta.updateTag({ property: 'og:title', content: title });
        this.meta.updateTag({ property: 'og:description', content: description });
      });
  }

  override updateTitle(snapshot: RouterStateSnapshot) {
    const page = this.buildTitle(snapshot);
    if (page) {
      this.openedPage.next(page);
    }

    // Parameters don't make a separate page
    const url = SITE_URL + snapshot.url.replace(/[?#].*/, '');
    this.meta.updateTag({ property: 'og:url', content: url });
    this.document.head.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
  }
}
