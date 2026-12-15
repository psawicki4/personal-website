import { describe, expect, it } from 'vitest';
import { changes, keepEdits } from './changes';

describe('changes', () => {
  it('should pick only the properties with a different value', () => {
    expect(changes({ x: 1, y: 2 }, { x: 1, y: 3 })).toEqual({ y: 3 });
    expect(changes({ x: 1, y: 2 }, { x: 1, y: 2 })).toEqual({});
  });
});

describe('keepEdits', () => {
  it('should start with what is saved', () => {
    expect(keepEdits({ label: 'A', x: 1 })).toEqual({ label: 'A', x: 1 });
  });

  it('should take over only what has changed in the meantime', () => {
    const previous = { source: { label: 'A', x: 1 }, value: { label: 'typed', x: 1 } };

    expect(keepEdits({ label: 'A', x: 5 }, previous)).toEqual({ label: 'typed', x: 5 });
    expect(keepEdits({ label: 'B', x: 1 }, previous)).toEqual({ label: 'B', x: 1 });
  });
});
