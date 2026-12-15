/** Only the properties that have a different value in the second object. */
export function changes<T extends object>(from: T, to: T): Partial<T> {
  const keys = Object.keys(to) as (keyof T)[];
  return Object.fromEntries(keys.filter((key) => from[key] !== to[key]).map((key) => [key, to[key]])) as Partial<T>;
}

/**
 * Puts into a form only what has changed in the diagram, for example the position of a dragged node.
 * The rest stays, because there may be something that the user has typed and not saved yet.
 */
export function keepEdits<T extends object>(saved: T, previous?: { source: T; value: T }): T {
  return previous ? { ...previous.value, ...changes(previous.source, saved) } : saved;
}
