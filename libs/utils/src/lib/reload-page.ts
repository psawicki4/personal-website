/**
 * Brings the current version of the website when a part of the open one doesn't load. After a deployment the server
 * has only new files, so a page opened before it can't load the rest of its own.
 */
export function reloadPage() {
  location.reload();
}
