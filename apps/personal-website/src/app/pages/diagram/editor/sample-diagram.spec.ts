import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { provideTranslocoTesting } from 'utils/testing';
import { describe, expect, it } from 'vitest';
import en from '../../../../assets/i18n/en.json';
import pl from '../../../../assets/i18n/pl.json';
import { PALETTE_ITEMS } from './palette/palette-items';
import { SAMPLE_EDGES, SAMPLE_NODES } from './sample-diagram';

describe('sample diagram', () => {
  it('should connect elements that exist', () => {
    const ids = SAMPLE_NODES.map(({ id }) => id);

    for (const { source, target } of SAMPLE_EDGES) {
      expect(ids).toContain(source);
      expect(ids).toContain(target);
    }
  });

  it('should have every text in both languages, also in the palette', () => {
    TestBed.configureTestingModule({ providers: [provideTranslocoTesting({ pl, en })] });
    const transloco = TestBed.inject(TranslocoService);
    const texts = [...SAMPLE_NODES, ...PALETTE_ITEMS, ...SAMPLE_EDGES].flatMap(({ data }) => [
      data.label,
      ...('note' in data && data.note ? [data.note] : []),
    ]);
    expect(texts).toHaveLength(21);

    for (const text of texts) {
      const key = typeof text === 'string' ? text : text.key;
      for (const lang of ['pl', 'en']) {
        expect(transloco.translate(key, {}, lang)).not.toBe(key);
      }
    }
  });
});
