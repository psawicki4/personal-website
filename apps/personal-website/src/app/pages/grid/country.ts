export interface Country {
  name: string;
  capital?: string | null;
  region: string;
  population: number;
  area?: number | null;
  independent: boolean;
  languages: { name: string }[];
}

/** Checks the answer of the API, which can change without notice. */
export function parseCountries(answer: unknown): Country[] {
  if (Array.isArray(answer) && answer.every(isCountry)) {
    return answer;
  }
  throw new Error('This is not a list of countries');
}

function isCountry(value: unknown): value is Country {
  return (
    isObject(value) &&
    typeof value['name'] === 'string' &&
    (isMissing(value['capital']) || typeof value['capital'] === 'string') &&
    typeof value['region'] === 'string' &&
    typeof value['population'] === 'number' &&
    (isMissing(value['area']) || typeof value['area'] === 'number') &&
    typeof value['independent'] === 'boolean' &&
    Array.isArray(value['languages']) &&
    value['languages'].every((language) => isObject(language) && typeof language['name'] === 'string')
  );
}

function isMissing(value: unknown) {
  return value === undefined || value === null;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
