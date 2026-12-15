import { inject } from '@angular/core';
import { NavigationError, Router } from '@angular/router';

/**
 * Opens a page the ordinary way when its code doesn't load. It happens on a page that was open during a deployment,
 * because the server has only files of the newest version.
 */
export function openFromServer({ url }: NavigationError) {
  // The first page has just come from the server, so asking for it again would never end
  if (inject(Router).navigated) {
    location.assign(url);
  }
}
