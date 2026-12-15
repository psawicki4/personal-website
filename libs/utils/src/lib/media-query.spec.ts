import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mediaQuery } from './media-query';

class FakeMediaQuery extends EventTarget {
  matches = true;

  change(matches: boolean) {
    this.matches = matches;
    this.dispatchEvent(new Event('change'));
  }
}

describe('mediaQuery', () => {
  let query: FakeMediaQuery;

  beforeEach(() => {
    query = new FakeMediaQuery();
    vi.stubGlobal('matchMedia', () => query);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('should follow the media query', () => {
    const matches = TestBed.runInInjectionContext(() => mediaQuery('(orientation: portrait)'));
    // The server cannot know the answer, so the first render must not depend on it
    expect(matches()).toBe(false);

    TestBed.tick();
    expect(matches()).toBe(true);

    query.change(false);
    expect(matches()).toBe(false);
  });

  it('should stop listening when its owner is destroyed', () => {
    const matches = TestBed.runInInjectionContext(() => mediaQuery('(orientation: portrait)'));
    TestBed.tick();

    TestBed.resetTestingModule();
    query.change(false);

    expect(matches()).toBe(true);
  });
});
