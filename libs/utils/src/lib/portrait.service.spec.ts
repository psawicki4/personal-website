import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PortraitService } from './portrait.service';

class FakeMediaQuery extends EventTarget {
  matches = true;

  change(matches: boolean) {
    this.matches = matches;
    this.dispatchEvent(new Event('change'));
  }
}

describe('PortraitService', () => {
  let query: FakeMediaQuery;

  beforeEach(() => {
    query = new FakeMediaQuery();
    vi.stubGlobal('matchMedia', () => query);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('should follow the orientation of the screen', () => {
    const { portrait } = TestBed.inject(PortraitService);
    // The server cannot know the orientation, so the first render must not depend on it
    expect(portrait()).toBe(false);

    TestBed.tick();
    expect(portrait()).toBe(true);

    query.change(false);
    expect(portrait()).toBe(false);
  });

  it('should stop listening when it is destroyed', () => {
    const { portrait } = TestBed.inject(PortraitService);
    TestBed.tick();

    TestBed.resetTestingModule();
    query.change(false);

    expect(portrait()).toBe(true);
  });
});
