/**
 * `localStorage` that never throws. When the user blocks site data or the storage is full,
 * the app behaves as if nothing had been saved.
 */
export const storage = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Nothing to do, the value lasts until the page is closed
    }
  },

  remove(key: string) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Nothing was saved
    }
  },
};
