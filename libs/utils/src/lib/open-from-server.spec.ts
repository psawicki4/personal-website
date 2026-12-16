import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withNavigationErrorHandler } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { openFromServer } from './open-from-server';

@Component({ template: '' })
class HomeComponent {}

describe('openFromServer', () => {
  const open = vi.spyOn(globalThis, 'open');

  beforeEach(() => {
    open.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: '', component: HomeComponent },
            { path: 'list', loadComponent: () => Promise.reject(new Error('This file is gone')) },
          ],
          withNavigationErrorHandler(openFromServer)
        ),
      ],
    });
  });

  it('should open a page from the server when its code does not load', async () => {
    const router = await RouterTestingHarness.create('/');

    await expect(router.navigateByUrl('/list?room=3')).rejects.toThrow('This file is gone');

    expect(open).toHaveBeenCalledExactlyOnceWith('/list?room=3', '_self');
  });

  it('should not load the first page over and over again', async () => {
    await expect(RouterTestingHarness.create('/list')).rejects.toThrow('This file is gone');

    expect(open).not.toHaveBeenCalled();
  });
});
